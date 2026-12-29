# Scientific calculator

A calculator that shows the whole expression, keeps a history and does scientific functions, in plain HTML, CSS and JavaScript.

## The problem it solves

Simple web calculators work one step at a time. As soon as a sum has brackets or mixed operators, people have to split it up, write down the parts and hope the order of operations is right.

**What users run into**

- `2 + 3 * 4` gives a different answer on different calculators
- One wrong key means typing everything again
- Earlier results are gone when they are needed again
- Most demo calculators run the input with `eval()`, which executes whatever is typed

## Features

- Follows the order of operations, with brackets, powers, percent and factorial
- sin, cos, tan and their inverses, ln, log, square root, π and e, in degrees or radians
- History of earlier sums that can be used again
- Results can be copied, and the history can be saved as a CSV file
- Memory keys and keyboard input
- Graphs of functions, such as `sin(x)` or `x^2 - 3`
- Unit converter for length, weight, volume, speed, data and temperature
- Clear messages for impossible sums, such as dividing by zero

## Built with

- HTML, CSS and JavaScript, no libraries
- A small parser in `engine.js` that never uses `eval()`
- Node's own test runner

## How to run it

1. On this page, click the green **Code** button, then **Download ZIP**. Extract the ZIP file.

2. Open the extracted folder and double-click `index.html`. It opens in your browser. Nothing has to be installed.

Tests: `node --test`

## Author

Kunal Singh, [github.com/72897](https://github.com/72897)
