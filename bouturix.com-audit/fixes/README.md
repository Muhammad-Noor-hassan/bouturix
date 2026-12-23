# Fix kit

1. `01-htaccess-redirect.txt`: top of `.htaccess`. Test: `curl -I https://coral-vulture-593670.hostingersite.com/` returns 301.
2. `02-llms.txt`: upload to the site root, unless a plugin or theme generates it; then clear its cache instead.
3. `03-titles-and-descriptions.csv`: paste into Yoast.

These files have not been tested on the live server.

## TO CONFIRM

- Real author names and credentials (no Person markup is supplied for this reason)
- The preview domain is not used for anything else
