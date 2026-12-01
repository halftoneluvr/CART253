/**
 * Prototyping Final 
 * Owen Dobson 
 * 
 * Final Prototype: Drawing tool, image maker, fidget of sorts! 
 */

"use strict";

let mousey = {
    x: undefined,
    y: 1000,
    size: 40
}

function setup() {
    createCanvas(1920, 1080); 
    background(245);
}



function draw() {
    background(245);
    followMouse();
}


function followMouse(){
    push();
    fill(235); 
    noStroke();
    mousey.x = constrain(mouseX, 80, width - 80); 
    ellipse(mousey.x, mousey.y, mousey.size)

    pop();
}