# Simple Shot for PrestaShop 9

Professional product image intake for PrestaShop, powered by [Simple Shot](https://github.com/prybytkow/simple-shot).

This module connects your PrestaShop catalog to the Simple Shot desktop app, allowing your team to send screenshots directly into product cards without manual downloads, renaming, or image re-uploads through the back office.

## Overview

The module exposes a dedicated API endpoint for the Simple Shot desktop application. Once connected, store managers, content editors, marketers, and support teams can:

- choose a product in Simple Shot
- capture any area of the screen
- send the first image as the cover image
- send the following images to the gallery
- keep product image workflows fast and consistent

This is especially useful for:

- product content preparation
- image collection from suppliers
- visual communication between teams
- rapid enrichment of product pages
- day-to-day catalog maintenance

## Why Use This Module

PrestaShop already provides product image management in the admin panel, but repetitive upload work is still manual. This module removes friction by turning Simple Shot into a focused product-image publishing tool for your store.

With this integration, your team can move from "take screenshot" to "image attached to product" in seconds.

## How It Works

1. Install and configure the module in PrestaShop.
2. Generate or copy the API key from the module settings.
3. Copy the exact module API URL shown in the module settings.
4. Paste that URL and API key into the Shop profile settings in Simple Shot.
5. Select a product in Simple Shot and start a screenshot series.
6. Send screenshots directly to the product.

Simple Shot uses the exact module URL from the settings. The application does not append extra path fragments automatically.

## Exact URL to Copy Into Simple Shot

In the module settings, the merchant should see an endpoint in this format:

```text
https://your-store.example/module/simpleshot/api
```

Copy that exact URL into the `Module API URL` field in Simple Shot.

## Core Integration Capabilities

- secure API key authentication
- product lookup by ID
- optional search by reference, name, or EAN
- cover image upload for the first screenshot in a series
- gallery image upload for additional screenshots
- compatibility with Simple Shot shop profiles and hotkeys

## Typical Workflow

A merchandiser opens Simple Shot, selects the connected PrestaShop profile, enters the product ID, captures a screenshot, and sends it directly to the product. The first screenshot becomes the cover image, while the next screenshots are added to the gallery.

This workflow reduces context switching and speeds up image handling for large or frequently updated catalogs.

## Who This Module Is For

- PrestaShop agencies
- e-commerce operators
- catalog managers
- content teams
- marketplace onboarding teams
- store owners who want faster media workflows

## About Simple Shot

[Simple Shot](https://github.com/prybytkow/simple-shot) is a desktop application for professional screen capture, annotation, and fast delivery into operational workflows. In this integration, it acts as the image creation and publishing companion for PrestaShop.

## Professional Development

This module is designed for production-oriented e-commerce workflows and professional catalog operations.

If you need custom implementation, branding, workflow extensions, or related e-commerce tooling, visit [prybytkow.ru](https://prybytkow.ru).

## Support and Custom Work

For custom development, integration improvements, agency collaboration, or tailored module features, contact the developer through [prybytkow.ru](https://prybytkow.ru).

## License

Add the license section that matches the final distribution model of your module.
