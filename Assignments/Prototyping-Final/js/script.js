/**
 * Prototyping Final 
 * Owen Dobson 
 * 
 * Final Prototype: Drawing tool, image maker, fidget of sorts! 
 */

"use strict";

let overcoat; 

let mousey = {
    x: undefined,
    y: 1000,
    size: 40
}

async function setup() {
    createCanvas(1920, 1080); 
    background(245);

    overcoat = await loadImage('assets/images/overcoat.png');
    image(overcoat, 0, 0, width, height);
}



function draw() {
    
}


function followMouse(){
    push();
    fill(235); 
    noStroke();
    mousey.x = constrain(mouseX, 80, width - 80); 
    ellipse(mousey.x, mousey.y, mousey.size);
    pop();
}