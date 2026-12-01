/**
 * Prototyping Final 
 * Owen Dobson 
 * 
 * Final Prototype: Drawing tool, image maker, fidget of sorts! 
 */

"use strict";

let overcoat; 
let BottomLeftBracket = {
    fill: 0
}
let TopRightBracket = {
    fill: 0
}

let myBrown = color(72, 45, 39);
let myPurple = color(104, 53, 113);
let myTan = color(194, 137, 69);
let myGrey = color(71, 71, 70);
let myChartreuse = color(187, 211, 1);
let myLilac = color(193, 191, 253);
let myLime = color(242, 254, 137); 
let myPalestPurple = color(232, 233, 245);
let myOffWhite = color(255, 251, 255);

async function setup() {
    createCanvas(1920, 1080); 
    background('red');

    overcoat = await loadImage('assets/images/overcoat.png');
}



function draw() {
    colourBars();
    image(overcoat, 0, 0, width, height); // draws overcoat 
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

function makeColour(r, g, b){
    push();
    let colour = {
        r: r,
        g: g,
        b: b
    }
    pop();
}