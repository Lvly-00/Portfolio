# Certificates

Put scans of your certificates in this folder (JPG, PNG, or WebP — landscape A4 works best).

Then open `assets/js/certificates.js`, find the matching entry, and set its `image` field to the
file name:

```js
image: 'assets/img/certificates/api-security-fundamentals-25.jpg',
```

To add a brand-new certificate, copy an entry in `assets/js/certificates.js` and follow the
comment at the top of that file. If you leave `image` empty, the page shows an engraved seal
placeholder instead, so nothing looks broken before the scan is ready.

You can delete this note once your files are here; it is not linked from the site.
