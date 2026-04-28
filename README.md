# AMFI Portfolio Value Calculator

This is a lightweight static frontend that reads the AMFI `NAVAll.txt` file, lets you search for a mutual fund scheme, enter units, and instantly calculates portfolio value.

## What is included

- `index.html` - app structure
- `styles.css` - responsive UI styling
- `app.js` - NAV parsing, fund search, and portfolio calculation
- `NAVAll.txt` - AMFI NAV source file used by the app
- `server.js` - optional local preview server

## How to use

1. Upload these files to a GitHub repository.
2. Enable GitHub Pages for the repo, or serve the folder with any simple static server.
3. Open the site.
4. Search for a fund name.
5. Select the scheme you want.
6. Enter units to see the portfolio value.

## Notes

- The page loads `NAVAll.txt` from the same folder, so it works well on GitHub Pages.
- For a quick local preview with Node, run `node server.js` and open `http://127.0.0.1:4173`.
- To refresh the data later, replace `NAVAll.txt` with the latest file from AMFI.
