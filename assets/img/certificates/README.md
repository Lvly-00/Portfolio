# Certificates

This folder holds the certificates shown on `certificates.html`.

- The **JPG** files are the card and lightbox images (rendered at 1600 px wide from the original
  PDFs). Their file names match the `image` field of each entry in `assets/js/certificates.js`.
- The **PDF** files are the originals; each entry's `link` opens its PDF, or the issuer's
  verification page where one exists (APISEC/Credly, Coursera).

To add a new certificate: save its picture here (JPG, PNG, or WebP, landscape works best), copy
an entry in `assets/js/certificates.js`, and point `image` at the new file. The steps are repeated
at the top of that file.
