![Two Time Zones · California ↔ Egypt · JavaScript](.github/cover.png)

# California ↔ Egypt

Two live clocks and a date-aware converter for planning a call between California and Egypt. The time difference changes during the year, so the converter uses the date of the call.

## Try it

Download the repository and open [index.html](index.html) in a browser. No build step or account is required. The page requests its display fonts from Google Fonts.

1. Choose California to Egypt or Egypt to California.
2. Enter the date and local time at the starting location.
3. Convert and check the destination date as well as the time, especially around midnight.

## How it works

[JavaScript](script.js) handles the live clocks and conversion using the browser's time zone data for `America/Los_Angeles` and `Africa/Cairo`. The [HTML](index.html) holds the controls, and the [stylesheet](styles.css) defines the layout and animation.

For a quick check, try a late evening in California and watch the date roll into the next day in Egypt.

---

[More projects by Kareem Elghetany](https://github.com/Kareem123mm)

