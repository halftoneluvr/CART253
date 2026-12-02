/**
 * Prototyping Final 
 * Owen Dobson 
 * 
 * Final Prototype: Drawing tool, image maker, fidget of sorts! 
 */

"use strict";

let overcoat;
let options = [];          // stores buttons 
let selectedOption = null; // has actively chosen button 

let BottomLeftBracket = { fill: 0 };
let TopRightBracket = { fill: 0 };

async function setup() {
    createCanvas(1920, 1080);
    overcoat = await loadImage('assets/images/overcoat.png');

    // declaring colours used in my pallet 
    const palette = [
        color(104, 53, 113),   // purple
        color(187, 211, 1),    // chartreuse
        color(72, 45, 39),     // brown
        color(71, 71, 70),     // grey
        // color(194, 137, 69),   // tan
        // color(193, 191, 253),  // lilac
        // color(242, 254, 137),  // lime 
    ];

    // creates buttons
    for (let i = 0; i < palette.length; i++) {
        options.push(makeOption(60 + i * 50, palette[i]));
    }
}

function draw() {
    background('red');
    colourBars();
    image(overcoat, 0, 0, width, height);

    updateOptions();   // works out which button the mouse is over
    drawOptions();     // draws them in their current state
    chooseLive();      // acts on the selected button
}

/**
 * Builds and returns one button object
 */
function makeOption(y, fill) {
    return {
        x: 60,
        y: y,
        size: 40,
        fill: fill,
        hovered: false,
        selected: false
    };
}

/**
 * Checks each button for hover 
 */
function updateOptions() {
    let overAny = false;
    for (let o of options) {
        o.hovered = dist(mouseX, mouseY, o.x, o.y) < o.size / 2;
        if (o.hovered) overAny = true;
    }
    cursor(overAny ? HAND : ARROW);
}

/**
 * Draws each button, bigger on hover and ringed when selected
 */
function drawOptions() {
    for (let o of options) {
        push();
        if (o.selected) {
            stroke(255);
            strokeWeight(4);
        } else {
            noStroke();
        }
        fill(o.fill);
        const s = o.hovered ? o.size * 1.15 : o.size;
        ellipse(o.x, o.y, s);
        pop();
    }
}

/**
 * Clicking a hovered button selects it and deselects the rest
 */
function mousePressed() {
    for (let o of options) {
        if (o.hovered) {
            for (let other of options) other.selected = false;
            o.selected = true;
            selectedOption = o;
        }
    }
}

/**
 * Acts on the chosen option (placeholder: recolours the brackets)
 */
function chooseLive() {
    if (selectedOption) {
        BottomLeftBracket.fill = selectedOption.fill;
        TopRightBracket.fill = selectedOption.fill;
    }
}

function colourBars(){
    push();
    fill(BottomLeftBracket.fill); 
    noStroke();
    rect(39, 600, 21, 440);
    rect(39, 1020, 292, 20);
    pop();
    push();
    fill(TopRightBracket.fill); 
    noStroke();
    rect(1860, 39, 21, 440);
    rect(1580, 39, 292, 20);
    pop();
}
