# Simple Shot for OpenCart 4

Professional product image intake for OpenCart, powered by [Simple Shot](https://github.com/prybytkow/simple-shot).

This module connects your OpenCart store to the Simple Shot desktop application so your team can send screenshots directly into product cards with a streamlined, editor-friendly workflow.

## Overview

The module provides a dedicated API endpoint for Simple Shot. After configuration, users can select a product in the desktop app and push screenshots into the catalog without going through a repetitive manual upload cycle inside the admin panel.

This integration is valuable when your store needs:

- faster product image handling
- quick content operations
- consistent gallery updates
- cleaner communication between marketing and catalog teams
- a practical workflow for supplier or competitor research screenshots

## Why Use This Module

OpenCart product media management works well for standard administration, but many day-to-day workflows still involve multiple manual steps. This module shortens that path significantly by letting Simple Shot send prepared screenshots directly into the target product.

The result is a faster and more reliable image workflow for operational e-commerce teams.

## How It Works

1. Install the module in OpenCart.
2. Open the module settings and generate or copy the API key.
3. Copy the exact API URL displayed in the module settings.
4. Paste the URL and key into the Shop profile in Simple Shot.
5. Pin a product in Simple Shot.
6. Capture and send screenshots directly into that product.

Simple Shot uses the exact URL that you paste into the settings. It does not generate or extend the module path automatically.

## Exact URL to Copy Into Simple Shot

In the module settings, the merchant should see an endpoint in this format:

```text
https://your-store.example/index.php?route=extension/simpleshot/api
```

Copy that exact URL into the `Module API URL` field in Simple Shot.

## Core Integration Capabilities

- secure API key authentication
- product lookup by ID
- optional search by SKU, name, or EAN
- first screenshot in a series as the cover image
- additional screenshots added to the gallery
- ready for fast back-office image operations

## Typical Workflow

A store operator selects the OpenCart profile in Simple Shot, enters or searches for the target product, captures the required screen area, and sends the image directly to the product. The first image in the series is treated as the cover image, while the rest become gallery items.

This is ideal for teams that need to enrich products quickly while preserving a simple operational process.

## Who This Module Is For

- OpenCart agencies
- e-commerce operations teams
- content editors
- catalog managers
- product onboarding teams
- merchants who want a faster way to fill product galleries

## About Simple Shot

[Simple Shot](https://github.com/prybytkow/simple-shot) is a desktop screenshot tool built for practical business workflows: capture, annotate, and deliver images where they are needed. In this setup, it becomes a direct publishing companion for OpenCart product imagery.

## Professional Development

This module is intended for serious commerce operations where speed, consistency, and usability matter.

For custom integrations, project work, or implementation support, visit [prybytkow.ru](https://prybytkow.ru).

## Support and Custom Work

If you need module customization, WooCommerce or PrestaShop equivalents, workflow changes, or client-specific enhancements, contact the developer via [prybytkow.ru](https://prybytkow.ru).

## License

Add the license section that matches the final distribution model of your module.
