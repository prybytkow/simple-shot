#!/usr/bin/env bash
# Embed AppImageSpec update information and generate .zsync for AppImageUpdate / Gear Lever.
# electron-builder (v26) still ships the legacy FUSE2 AppImage runtime; re-packing with
# current appimagetool also upgrades to the static type2 runtime (no libfuse2 on the host).
# electron-builder does not write the .upd_info ELF section; this post-processes its AppImages.
#
# Usage:
#   scripts/embed-appimage-update-info.sh [release-dir]
#
# Env (optional):
#   APPIMAGE_GH_OWNER   default: prybytkow
#   APPIMAGE_GH_REPO    default: simple-shot
#   APPIMAGE_ZSYNC_PATTERN  default: Simple-Shot-*.AppImage.zsync
set -euo pipefail

RELEASE_DIR="${1:-release}"
OWNER="${APPIMAGE_GH_OWNER:-prybytkow}"
REPO="${APPIMAGE_GH_REPO:-simple-shot}"
ZSYNC_PATTERN="${APPIMAGE_ZSYNC_PATTERN:-Simple-Shot-*.AppImage.zsync}"
UPDATE_INFO="gh-releases-zsync|${OWNER}|${REPO}|latest|${ZSYNC_PATTERN}"

if [[ ! -d "${RELEASE_DIR}" ]]; then
  echo "Release directory not found: ${RELEASE_DIR}" >&2
  exit 1
fi

shopt -s nullglob
mapfile -t APPIMAGES < <(find "${RELEASE_DIR}" -maxdepth 1 -type f -name '*.AppImage' | sort)
if [[ ${#APPIMAGES[@]} -eq 0 ]]; then
  echo "No AppImage files found in ${RELEASE_DIR}" >&2
  exit 1
fi

WORKDIR="$(mktemp -d)"
cleanup() {
  rm -rf "${WORKDIR}"
}
trap cleanup EXIT

TOOL="${WORKDIR}/appimagetool-x86_64.AppImage"
echo "Downloading appimagetool…"
wget -q -O "${TOOL}" \
  "https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-x86_64.AppImage"
chmod +x "${TOOL}"

update_latest_linux_yml() {
  local appimage="$1"
  local yml="${RELEASE_DIR}/latest-linux.yml"
  [[ -f "${yml}" ]] || return 0

  local name sha size
  name="$(basename "${appimage}")"
  sha="$(openssl dgst -sha512 -binary "${appimage}" | base64 | tr -d '\n')"
  size="$(wc -c < "${appimage}" | tr -d ' ')"

  # Refresh sha512/size for the AppImage entry so electron-updater still validates.
  # Drop blockMapSize: re-packing with appimagetool invalidates electron-builder's embedded blockmap.
  awk -v n="${name}" -v s="${sha}" -v z="${size}" '
    BEGIN { in_file = 0 }
    /^files:/ { print; next }
    /^  - url: / {
      in_file = ($3 == n)
      print
      next
    }
    in_file && /^    sha512: / { print "    sha512: " s; next }
    in_file && /^    size: / { print "    size: " z; next }
    in_file && /^    blockMapSize: / { next }
    /^path: / {
      if ($2 == n) path_match = 1; else path_match = 0
      print
      next
    }
    path_match && /^sha512: / { print "sha512: " s; next }
    { print }
  ' "${yml}" > "${yml}.new"
  mv "${yml}.new" "${yml}"
  echo "Updated checksums in ${yml} for ${name}"
}

for appimage in "${APPIMAGES[@]}"; do
  appimage="$(cd "$(dirname "${appimage}")" && pwd)/$(basename "${appimage}")"
  echo "Embedding update info into ${appimage}"
  echo "  ${UPDATE_INFO}"

  extract_dir="${WORKDIR}/extract-$(basename "${appimage}")"
  mkdir -p "${extract_dir}"
  (
    cd "${extract_dir}"
    # Prefer the AppImage's own extractor (works without FUSE).
    "${appimage}" --appimage-extract >/dev/null
  )

  if [[ ! -d "${extract_dir}/squashfs-root" ]]; then
    echo "Failed to extract ${appimage}" >&2
    exit 1
  fi

  # electron-builder AppDirs often extract as 0700; appimagetool requires a+rX.
  chmod -R a+rX "${extract_dir}/squashfs-root"
  if [[ -f "${extract_dir}/squashfs-root/AppRun" ]]; then
    chmod a+rx "${extract_dir}/squashfs-root/AppRun"
  fi

  # appimagetool only probes <desktop-basename>.appdata.xml; keep a copy under that
  # name when the reverse-DNS .metainfo.xml is already present.
  metainfo_dir="${extract_dir}/squashfs-root/usr/share/metainfo"
  canonical_metainfo="${metainfo_dir}/io.github.prybytkow.SimpleShot.metainfo.xml"
  legacy_appdata="${metainfo_dir}/simple-shot.appdata.xml"
  if [[ -f "${canonical_metainfo}" && ! -f "${legacy_appdata}" ]]; then
    mkdir -p "${metainfo_dir}"
    cp -f "${canonical_metainfo}" "${legacy_appdata}"
    echo "Added ${legacy_appdata} for appimagetool AppStream probe"
  fi

  out_name="$(basename "${appimage}")"
  # Keep a stable, space-free output name for GitHub Releases / zsync patterns.
  out_name="${out_name// /-}"
  out_tmp="${WORKDIR}/${out_name}"
  ARCH=x86_64 "${TOOL}" --appimage-extract-and-run \
    -u "${UPDATE_INFO}" \
    "${extract_dir}/squashfs-root" \
    "${out_tmp}"

  if [[ ! -f "${out_tmp}" ]]; then
    echo "appimagetool did not produce ${out_tmp}" >&2
    exit 1
  fi

  final_appimage="$(dirname "${appimage}")/${out_name}"
  mv -f "${out_tmp}" "${final_appimage}"
  chmod +x "${final_appimage}"
  if [[ "${final_appimage}" != "${appimage}" && -f "${appimage}" ]]; then
    rm -f "${appimage}"
  fi

  # appimagetool/zsyncmake may write the .zsync next to out_tmp, in CWD, or
  # under WORKDIR with a slightly different basename — search broadly.
  zsync_src=""
  for candidate in \
    "${out_tmp}.zsync" \
    "${PWD}/$(basename "${out_tmp}").zsync" \
    "${final_appimage}.zsync"
  do
    if [[ -f "${candidate}" ]]; then
      zsync_src="${candidate}"
      break
    fi
  done
  if [[ -z "${zsync_src}" ]]; then
    zsync_src="$(find "${WORKDIR}" -type f -name '*.zsync' 2>/dev/null | head -n 1 || true)"
  fi
  if [[ -z "${zsync_src}" || ! -f "${zsync_src}" ]]; then
    if command -v zsyncmake >/dev/null 2>&1; then
      echo "Running zsyncmake fallback for ${final_appimage}"
      (cd "$(dirname "${final_appimage}")" && zsyncmake -u "${UPDATE_INFO}" "$(basename "${final_appimage}")")
      zsync_src="${final_appimage}.zsync"
    fi
  fi
  if [[ -n "${zsync_src}" && -f "${zsync_src}" ]]; then
    if [[ "${zsync_src}" != "${final_appimage}.zsync" ]]; then
      mv -f "${zsync_src}" "${final_appimage}.zsync"
    fi
    echo "Generated ${final_appimage}.zsync"
  else
    echo "Warning: .zsync was not generated for ${final_appimage}" >&2
  fi

  update_latest_linux_yml "${final_appimage}"

  # Verify embedded update information when the runtime supports the flag.
  if "${final_appimage}" --appimage-updateinformation >"${WORKDIR}/updinfo.txt" 2>/dev/null; then
    echo "Embedded update information:"
    cat "${WORKDIR}/updinfo.txt" || true
  fi
done

echo "Done."
