/**
 * Prototyping Final 
 * Owen Dobson 
 * 
 * Final Prototype: Drawing tool, image maker, fidget of sorts! 
 */

"use strict";

let overcoat;              // adds over the design 
let backBack; 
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

let marksLayer;
let lastSelectedOption = null;

// type, if you please

let textObjects = []; // array for objects 

// defines alphabet 
const words = {
    a: "apathy",
    b: "bewilder",
    c: "crave",
    d: "disdain", 
    e: "emphatic", 
    f: "foresight",
    g: "goblin",
    h: "heliotrope",
    i: "iterate",
    j: "julienne", 
    k: "koch", 
    l: "lament", 
    m: "mouthy", 
    n: "negate", 
    o: "orthographic", 
    p: "pneuma", 
    q: "quanta",
    r: "required", 
    s: "suppose", 
    t: "tonic",
    u: "utero", 
    v: "vestigial",
    w: "wanton", 
    x: "xavier", 
    y: "yelp", 
    z: "zenith"
};

// recursive
let origin;
let distFromOrigin = 0;
const reach = 1000;
const maxDepth = 8;
let armLength = 10; 
let spread = 10;
let savedTrees= []; 

// camera function 
let camera;

// Camera blur slider
let blurValue = 75;
let sliderX = 1643;
let sliderY = 1020;
let sliderMin = 1643;
let sliderMax = 1860;
let sliderDragging = false;
let sliderRadius = 20;


async function setup() {
    createCanvas(1920, 1080);
    background(245);
    overcoat = await loadImage('assets/images/overcoat.png');
    backBack = await loadImage('assets/images/backBack.jpeg');

    marksLayer = createGraphics(1920, 1080);
    marksLayer.colorMode(HSB);
    marksLayer.angleMode(DEGREES); // keep consistent if using degrees

    // declaring colours used in my pallet 
    const palette = [
        color(72, 45, 39, 50),     // brown
        color(104, 53, 113, 50),   // purple
        //color(187, 211, 1, 50),    // chartreuse
        // color(242, 254, 137),  // lime
        color(71, 71, 70, 50),     // grey
        // color(194, 137, 69),   // tan
        // color(193, 191, 253),  // lilac
    ];

    // creates buttons
    for (let i = 0; i < palette.length; i++) {
        options.push(makeOption(60 + i * 50, palette[i]));
    }

    // sets up origin
    origin = { 
        x: width/2,
        y: height/2
    }

    // Set up camera
    camera = createCapture(VIDEO);
    camera.size(width, height);
    camera.hide(); // hides the default HTML video element

    // Fourth button: Camera
    options.push(makeOption(210, color(255, 255, 255, 100)));
}

function draw() {
    background(245);
    image(backBack, 0, 0, width, height);
    colourBars();

    // Clear persistent layer whenever selection changes
    if (selectedOption !== lastSelectedOption) {
        //marksLayer.clear();
        lastSelectedOption = selectedOption;
    }

    // Hippie-Curious
    if (options[0].selected) {
    drawMarks();

    push();
    colorMode(HSB);
    options[0].fill = color(user.fill.h, user.fill.s, user.fill.b, 150);
    pop();
    }

    // Draw saved persistent marks over the background, under the overcoat
    push();
        drawingContext.filter = 'blur(25px)';
        image(marksLayer, 0, 0);
        drawingContext.filter = 'none';
    pop();

    // type, if you please
    if (options[1].selected) {
    const s = map(sin(frameCount * 0.005), -1, 1, -1.25, 1.25);

    push();
    drawingContext.filter = 'blur(2px)';   // only the text gets this
    for (let t of textObjects) {
        push();
        translate(width / 2, height / 2);
        scale(s);
        // Draw relative to center (0, 0), or adjust t.x/t.y if stored in screen coordinates:
        drawText({ ...t, x: t.x - width / 2, y: t.y - height / 2 });
        pop();
    }
    drawingContext.filter = 'none';
    pop();

    if (textObjects.length > 26) textObjects.shift();
    }
    if (options[1].selected) {
        const lastText = textObjects[textObjects.length - 1];
        if (lastText) {
            push();
            colorMode(RGB, 255);
            options[1].fill = color(
                lastText.fill.r,
                lastText.fill.g,
                lastText.fill.b,
                lastText.fill.a
            );
            pop();
        }  
    }
    

    // recursive tree
    if (options[2].selected) {

        push();

        stroke(255, 255, 255, 50);

        // Measure mouse distance from origin
        const d = dist(
            mouseX,
            mouseY,
            origin.x,
            origin.y
        );

        const target = constrain(d / reach, 0, 1);

        distFromOrigin = lerp(
            distFromOrigin,
            target,
            0.075
        );

        // Adjust tree dimensions
        armLength = map(
            distFromOrigin,
            0,
            1,
            10,
            40
        );

        spread = map(
            distFromOrigin,
            0,
            1,
            10,
            25
        );

        // Draw previously saved trees
        for (let t of savedTrees) {
            drawTree(t.armLength, t.spread);
        }

        // Draw current tree
        drawTree(armLength, spread);

        pop();
    }

    // Camera
    if (options[3].selected) {
        push();

        drawingContext.filter = 'blur(${blurValue}px)'; // blur camera
        tint(255, 100);                      // transparency
        image(camera, 0, 0, width, height);

        drawingContext.filter = 'none';
        pop();
    }
    // Slider for blur effect
    adjustmentsSlider();

    // finishes on the top of all the drawings 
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

        const s = o.hovered ? o.size * 1.15 : o.size;

        if (o.selected) {
            stroke(255);
            strokeWeight(3);
            fill(o.fill);

            drawingContext.shadowBlur = 15;
            drawingContext.shadowColor = 'white';

        } else {
            stroke(180);
            strokeWeight(2);
            noFill();

            drawingContext.shadowBlur = 0;
        }

        ellipse(o.x, o.y, s);

        drawingContext.shadowBlur = 0;
        pop();
    }
}

/**
 * Clicking a hovered button selects it
 */
function mousePressed() {

    // Check if slider is being clicked
    if (
        mouseY > sliderY - 25 &&
        mouseY < sliderY + 25 &&
        mouseX >= sliderMin - 20 &&
        mouseX <= sliderMax + 20
    ) {
        sliderDragging = true;
        updateBlurSlider();
        return;
    }

    // Check buttons
    for (let o of options) {
        if (o.hovered) {
            o.selected = !o.selected;
        }
    }
}

/**
 * Acts on the chosen option (placeholder: recolours the brackets)
 */
function chooseLive() {
    for (let o of options) {
        if (o.selected) {
            BottomLeftBracket.fill = o.fill;
            TopRightBracket.fill = o.fill;
        }
    }
}

function colourBars(){
    push();
    fill(BottomLeftBracket.fill, 20); 
    noStroke();
    rect(39, 600, 21, 440);
    rect(39, 1020, 292, 20);
    pop();
    push();
    fill(TopRightBracket.fill, 20); 
    noStroke();
    rect(1860, 39, 21, 440);
    rect(1580, 39, 292, 20);
    pop();
}


/**
 * Draws the pattern based on user activity
*/
function drawMarks() {
    if (!mouseIsPressed) return;

    user.x = mouseX;
    user.y = mouseY;

    // Top-Left
    marksLayer.push();
    drawPatternToLayer(marksLayer);
    marksLayer.pop();

    // Top-Right
    marksLayer.push();
    marksLayer.translate(width, 0);
    marksLayer.scale(-1, 1);
    drawPatternToLayer(marksLayer);
    marksLayer.pop();

    // Bottom-Left
    marksLayer.push();
    marksLayer.translate(0, height);
    marksLayer.scale(1, -1);
    drawPatternToLayer(marksLayer);
    marksLayer.pop();

    // Bottom-Right
    marksLayer.push();
    marksLayer.translate(width, height);
    marksLayer.scale(-1, -1);
    drawPatternToLayer(marksLayer);
    marksLayer.pop();
}

function drawPatternToLayer(pg) {
    pg.push();
    pg.colorMode(HSB);
    pg.noStroke();
    pg.fill(user.fill.h, user.fill.s, user.fill.b, 100);
    pg.ellipse(user.x, user.y, user.size);
    pg.pop();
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
        fill(user.fill.h, user.fill.s, user.fill.b, 100);
        ellipse(pos.x, pos.y, user.size);
    }
    pop(); 
}

function mouseDragged(){
    //creates variation in size based on mouse drag 
    if(growing.size){
        user.size += 0.005;
            if(user.size >= 35){
                growing.size = false;
            }
    } else{
        user.size -= 0.008;
        if(user.size <= 12) {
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
    // // changes values of saturation
    // if(growing.s){
    //     user.fill.s += 1;
    //         if(user.fill.s >= 0){
    //             growing.s = false;
    //         }
    //     } else{
    //         user.fill.s -= 1;
    //     if(user.fill.s <= 100) {
    //         growing.s = true;
    //     }
    // }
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

    // Dragging the blur slider
    if (sliderDragging) {
        updateBlurSlider();
        return;
    }
}

function spawnText(word){
    textObjects.push({  
        content: word,
        x: random(width),
        y: random(height), 
        size: random(18, 60), 
        fill: {
            r: random([210,255]), 
            g: random([210,255]),
            b: random([210,255]), 
            a: 100
        },
        strokeWeight: 0,
        stroke: {
            r: random([210,255]), 
            g: random([210,255]),
            b: random([210,255]), 
            a: 100
        },
    });
}
function drawText(t){
    push();
    fill(t.fill.r, t.fill.g, t.fill.b, t.fill.a);
    stroke(t.stroke.r, t.stroke.g, t.stroke.b, t.stroke.a);
    strokeWeight(t.strokeWeight);
    textSize(t.size);
    textFont("Times New Roman");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);
    text(t.content, t.x, t.y);
    pop(); 
}

function keyPressed(){
    if (!options[1].selected) return;
    let word = words[key.toLowerCase()]; // accounts for caplocks 

    if (word){
        spawnText(word);
    }
    if (key === 'Enter'){
        textObjects.length = 0;
    }
}

function drawTree(len, spr){
   for(let i = 0; i < 8; i++){
       push();
        translate(origin.x, origin.y);
        rotate(i * 45);
        branch(len, maxDepth, spr); 
        pop(); 
    }
}

function branch(len, depth, spread){
    if(depth === 0) return;

    line(0, 0, 0, -len);
    translate(0, -len);

    // right 
    push();
    rotate(spread);
    branch(len*0.3, depth - 1, spread);
    pop();

    // left 
    push();
    rotate(-spread);
    branch(len*1.2, depth - 1, spread);
    pop();
}

function mouseClicked() {
    // accounts for slider clicks 
    if (
    mouseY > sliderY - 25 &&
    mouseY < sliderY + 25 &&
    mouseX >= sliderMin - 20 &&
    mouseX <= sliderMax + 20
    ) {
    return;
}

    if (options.some(o => dist(mouseX, mouseY, o.x, o.y) < o.size / 2)) {
        return;
    }

    savedTrees.push({
        armLength: armLength,
        spread: spread
    });

    if (savedTrees.length > 3) {
        savedTrees.shift();
    }
}

function adjustmentsSlider() {
    push();

    // Slider handle
    let handleX = map(blurValue, 0, 100, sliderMin, sliderMax);

    fill(255, 255, 255, 100);
    noStroke();
    ellipse(handleX, sliderY, sliderRadius * 2);

    pop();
}

function updateBlurSlider() {
    sliderX = constrain(mouseX, sliderMin, sliderMax);

    blurValue = map(
        sliderX,
        sliderMin,
        sliderMax,
        0,
        100
    );
}

function mouseReleased() {
    sliderDragging = false;
}