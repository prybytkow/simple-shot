# Simple Shot for WordPress / WooCommerce

Professional product image intake for WooCommerce, powered by [Simple Shot](https://github.com/prybytkow/simple-shot).

This module connects a WordPress / WooCommerce store to the Simple Shot desktop app and allows screenshots to be routed directly into WooCommerce product image workflows.

## Overview

The module exposes a dedicated API endpoint for the Simple Shot desktop application. This gives content teams and store operators a direct bridge between visual capture and product media management.

Instead of saving screenshots locally and uploading them manually later, users can:

- choose a WooCommerce product in Simple Shot
- capture the needed screen area
- send the first screenshot as the main product image
- send the next screenshots to the product gallery

This makes screenshot-based catalog work faster, cleaner, and easier to delegate.

## Why Use This Module

WooCommerce is flexible, but repetitive product image work can still be time-consuming when teams rely on manual save-and-upload steps. This module turns Simple Shot into a direct image publishing tool for WooCommerce operations.

It is especially useful for:

- catalog enrichment
- supplier content processing
- visual product documentation
- operations teams updating many products
- agencies managing e-commerce content for clients

## How It Works

1. Install and configure the module in WordPress / WooCommerce.
2. Copy the API key from the module settings.
3. Copy the exact API URL shown in the module settings.
4. Paste both values into the Shop profile in Simple Shot.
5. Select a product and begin a screenshot series.
6. Send screenshots directly into WooCommerce product media.

Simple Shot uses the exact URL entered in the shop profile settings. It does not append any extra path automatically.

## Exact URL to Copy Into Simple Shot

In the module settings, the merchant should see an endpoint in this format:

```text
https://your-store.example/wp-json/simpleshot/v1
```

Copy that exact URL into the `Module API URL` field in Simple Shot.

## Core Integration Capabilities

- secure API key authentication
- product lookup by ID
- optional search by SKU, name, or EAN
- main-image handling for the first screenshot in a series
- gallery handling for additional screenshots
- direct compatibility with the Simple Shot desktop workflow

## Typical Workflow

A content editor opens Simple Shot, switches to the WooCommerce profile, selects the product, takes the screenshot, and sends it straight into the product media flow. The first image becomes the primary image for the series, while following captures expand the gallery.

This helps teams publish faster without turning screenshot collection into a fragmented, manual process.

## Who This Module Is For

- WooCommerce agencies
- WordPress developers
- store operators
- product content teams
- e-commerce managers
- businesses that regularly create screenshot-based product visuals

## About Simple Shot

[Simple Shot](https://github.com/prybytkow/simple-shot) is a professional desktop screenshot application focused on practical publishing workflows. For WooCommerce, it acts as a fast capture-and-deliver companion for product image updates.

## Professional Development

This module is aimed at professional e-commerce usage where clarity, speed, and reliable media operations matter.

For custom WooCommerce integrations, workflow design, or implementation support, visit [prybytkow.ru](https://prybytkow.ru).

## Support and Custom Work

If you need a branded version, client-specific behavior, additional metadata support, or cross-CMS implementation work, contact the developer through [prybytkow.ru](https://prybytkow.ru).

## License

Add the license section that matches the final distribution model of your module.
