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

// Hippie-Curious

//setting up user variables 
let user = {
    x: undefined,
    y: undefined,
    size: 10,
    fill: {
        h: 0,
        s: 30,
        b: 65
    }
}

let trail = [];

let growing = {
    size: true,
    h: true,
    s: true,
    b: true
}

let lastSelectedOption = null;

async function setup() {
    createCanvas(1920, 1080);
    background(220);
    overcoat = await loadImage('assets/images/overcoat.png');

    // declaring colours used in my pallet 
    const palette = [
        color(72, 45, 39),     // brown
        color(104, 53, 113),   // purple
        color(187, 211, 1),    // chartreuse
        // color(242, 254, 137),  // lime
        color(71, 71, 70),     // grey
        // color(194, 137, 69),   // tan
        // color(193, 191, 253),  // lilac
    ];

    // creates buttons
    for (let i = 0; i < palette.length; i++) {
        options.push(makeOption(60 + i * 50, palette[i]));
    }
}

function draw() {
    colourBars();

    // Clear persistent marks as soon as selection changes away from options[0]
    if (selectedOption !== lastSelectedOption) {
        if (lastSelectedOption === options[0] && selectedOption !== options[0]) {
            trail = [];
        }
        lastSelectedOption = selectedOption;
    }

    if (selectedOption === options[0]) {
        drawMarks();
    }
  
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
        size: 41,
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


/**
 * Draws the pattern based on user activity
*/
function drawMarks() {
    user.x = mouseX;
    user.y = mouseY;

    if (mouseIsPressed) {
        trail.push({
            x: user.x,
            y: user.y
        });
    } else {
        trail = [];
    }

    // Top-Left
    push();
    drawPattern();
    pop();

    // Top-Right
    push();
    translate(width, 0);
    scale(-1, 1);
    drawPattern();
    pop();

    // Bottom-Left
    push();
    translate(0, height);
    scale(1, -1);
    drawPattern();
    pop();

    // Bottom-Right
    push();
    translate(width, height);
    scale(-1, -1);
    drawPattern();
    pop();
}

function drawPattern() {
    push();
    colorMode(HSB);
    noStroke();
    fill(user.fill.h, user.fill.s, user.fill.b);
    for (let pos of trail) {
        ellipse(pos.x, pos.y, user.size);
    }
    pop();
}

function drawPattern(){
    push();
    if(mouseIsPressed){
        trail.push({
            x: user.x,
            y: user.y
        });
    }
    else{
        trail = [];
    }
    for(let pos of trail){
        colorMode(HSB);
        noStroke();
        fill(user.fill.h, user.fill.s, user.fill.b);
        ellipse(pos.x, pos.y, user.size);
    }
    pop(); 
}

function mouseDragged(){
    //creates variation in size based on mouse drag 
    if(growing.size){
        user.size += 0.005;
            if(user.size >= 17.5){
                growing.size = false;
            }
    } else{
        user.size -= 0.008;
        if(user.size <= 5) {
            growing.size = true;
        }
    }
    // changes values of hue 
    if(growing.h){
        user.fill.h += 3;
            if(user.fill.h >= 360){
                growing.h = false;
            }
    } else{
        user.fill.h -= 3;
        if(user.fill.h <= 0) {
            growing.h = true;
        }
    }
    // changes values of saturation
    if(growing.s){
        user.fill.s += 1;
            if(user.fill.s >= 0){
                growing.s = false;
            }
    } else{
        user.fill.s -= 1;
        if(user.fill.s <= 20) {
            growing.s = true;
        }
    }
    // changes values of brightness/value
    if(growing.b){
        user.fill.b += 1;
            if(user.fill.b >= 85){
                growing.b = false;
            }
    } else{
        user.fill.b -= 1;
        if(user.fill.b <= 55) {
            growing.b = true;
        }
    }
}