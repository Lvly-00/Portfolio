# Certificates

This folder holds the certificates shown on `certificates.html`.

- The lowercase **JPG** files are the card and lightbox images (made at up to 1600 px wide from the
  original uploads). Their file names match the `image` field of each entry in
  `assets/js/certificates.js`.
- The **PDF**, **PNG**, and title-case **JPG** files are the original uploads; each entry's `link`
  opens its original, or the issuer's verification page where one exists (APISEC/Credly, Coursera).

To add a new certificate: save its picture here (JPG, PNG, or WebP, landscape works best), copy
an entry in `assets/js/certificates.js`, and point `image` at the new file. Competition entries use
`categories: ['competition', ...]` so they all appear together under Competitions & Awards. The
steps are repeated at the top of `assets/js/certificates.js`.
