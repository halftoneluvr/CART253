/**
 * Prototyping Final 
 * Owen Dobson 
 * 
 * Final Prototype: Drawing tool, image maker, fidget of sorts! 
 */

"use strict";

const CONFIG_PATH = "assets/data/config.json";

// The four mirrored copies of the marks: where each origin sits (as a
// fraction of the canvas) and how it is flipped.
const MIRRORS = [
    { tx: 0, ty: 0, sx: 1,  sy: 1 },   // top-left (original)
    { tx: 1, ty: 0, sx: -1, sy: 1 },   // top-right
    { tx: 0, ty: 1, sx: 1,  sy: -1 },  // bottom-left
    { tx: 1, ty: 1, sx: -1, sy: -1 }   // bottom-right
];

/**
 * States variables that are not in JSON 
 */

let config;      // everything loaded from config.json
let overcoat;    // image drawn over the top of everything
let backBack;    // background image

let options = [];     // every button, in display order
const buttons = {};   // the same buttons by id: buttons.marks, buttons.text, ...
let bracketFill = 0;  // colour of the corner brackets (follows the selected button)

// Marks
let marksLayer;       // persistent drawing surface for the marks
const user = {
    x: undefined,
    y: undefined,
    size: 0,
    fill: { h: 0, s: 0, b: 0 }
};
// Tracks whether each value is currently rising (up) or falling
const direction = {
    size: { up: true },
    hue: { up: true },
    brightness: { up: true }
};

// Text
let textObjects = [];

// Tree
let origin;
let distFromOrigin = 0;
let armLength = 0;
let spread = 0;
let savedTrees = [];

// Camera and its blur slider
let webcam;
let blurValue = 0;
let sliderDragging = false;

/**
 * Setup: Loads the config and assets, then builds the canvas and each layer.
 */
async function setup() {
    config = await loadJSON(CONFIG_PATH);

    createCanvas(config.canvas.width, config.canvas.height);
    background(config.canvas.background);

    overcoat = await loadImage(config.assets.overcoat);
    backBack = await loadImage(config.assets.backBack);

    setupMarks();
    setupButtons();
    setupTree();
    setupCamera();

    blurValue = config.slider.initialValue;
}

/**
 * Creates the marks layer and sets the starting values.
 */
function setupMarks() {
    const m = config.marks;

    marksLayer = createGraphics(width, height);
    marksLayer.colorMode(HSB, 360, 100, 100, 100);
    marksLayer.angleMode(DEGREES);

    user.size = m.size.initial;
    user.fill = {
        h: m.hue.initial,
        s: m.saturation,
        b: m.brightness.initial
    };
}

/**
 * Builds one button per entry in config.buttons.items.
 */
function setupButtons() {
    const b = config.buttons;

    b.items.forEach((item, i) => {
        const option = {
            id: item.id,
            x: b.x,
            y: b.firstY + i * b.spacing,
            size: b.size,
            fill: color(...item.fill),
            hovered: false,
            selected: false
        };
        options.push(option);
        buttons[item.id] = option;
    });
}

/**
 * Sets the tree's origin and starting dimensions.
 */
function setupTree() {
    origin = { x: width / 2, y: height / 2 };
    armLength = config.tree.armLength.min;
    spread = config.tree.spread.min;
}

/**
 * Starts the webcam without showing the default video element.
 */
function setupCamera() {
    webcam = createCapture(VIDEO);
    webcam.size(width, height);
    webcam.hide();
}

/**
 * Draw Loop: Draws the layers from back to front, then the interface on top.
 */
function draw() {
    background(config.canvas.background);
    image(backBack, 0, 0, width, height);
    drawBrackets();

    // Marks: add to the persistent layer, then always show the layer
    if (buttons.marks.selected) {
        addMarks();
        updateMarksButtonColour();
    }
    drawMarksLayer();

    // Text
    if (buttons.text.selected) {
        drawTextLayer();
    }

    // Tree
    if (buttons.tree.selected) {
        drawTrees();
    }

    // Camera
    if (buttons.camera.selected) {
        drawCamera();
    }

    drawBlurSlider();

    // The overcoat finishes on top of all the drawings
    image(overcoat, 0, 0, width, height);

    updateButtons();
    drawButtons();
    syncBracketColour();
}

/**
 * Interface: Returns true if the mouse is over the given button.
 */
function isOverButton(o) {
    return dist(mouseX, mouseY, o.x, o.y) < o.size / 2;
}

/**
 * Returns true if the mouse is over any button.
 */
function overAnyButton() {
    return options.some(isOverButton);
}

/**
 * Updates each button's hover state and the cursor.
 */
function updateButtons() {
    for (const o of options) {
        o.hovered = isOverButton(o);
    }
    cursor(options.some(o => o.hovered) ? HAND : ARROW);
}

/**
 * Draws each button: larger on hover, ringed and glowing when selected.
 */
function drawButtons() {
    const b = config.buttons;

    for (const o of options) {
        push();
        const diameter = o.hovered ? o.size * b.hoverScale : o.size;

        if (o.selected) {
            stroke(b.style.selectedStroke);
            strokeWeight(b.style.selectedWeight);
            fill(o.fill);
            drawingContext.shadowBlur = b.style.glow;
            drawingContext.shadowColor = "white";
        } else {
            stroke(b.style.idleStroke);
            strokeWeight(b.style.idleWeight);
            noFill();
            drawingContext.shadowBlur = 0;
        }

        ellipse(o.x, o.y, diameter);
        drawingContext.shadowBlur = 0;
        pop();
    }
}

/**
 * Draws the corner brackets in the current bracket colour.
 */
function drawBrackets() {
    const b = config.brackets;

    push();
    noStroke();
    fill(bracketFill, b.alpha);
    for (const r of [...b.bottomLeft, ...b.topRight]) {
        rect(...r);
    }
    pop();
}

/**
 * Makes the brackets take the colour of the selected button.
 * If several are selected, the last one in the list wins.
 */
function syncBracketColour() {
    for (const o of options) {
        if (o.selected) {
            bracketFill = o.fill;
        }
    }
}

/**
 * Marks: While the mouse is held, stamps the brush into all four mirrored corners.
 */
function addMarks() {
    if (!mouseIsPressed) return;

    user.x = mouseX;
    user.y = mouseY;

    for (const m of MIRRORS) {
        marksLayer.push();
        marksLayer.translate(width * m.tx, height * m.ty);
        marksLayer.scale(m.sx, m.sy);
        stampMark(marksLayer);
        marksLayer.pop();
    }
}

/**
 * Draws a single brush dot onto the given layer.
 */
function stampMark(pg) {
    pg.push();
    pg.noStroke();
    pg.fill(user.fill.h, user.fill.s, user.fill.b, config.marks.alpha);
    pg.ellipse(user.x, user.y, user.size);
    pg.pop();
}

/**
 * Shows the marks layer. The blur is applied while displaying it, so the
 * stored marks stay sharp underneath.
 */
function drawMarksLayer() {
    push();
    drawingContext.filter = `blur(${config.marks.blur}px)`;
    image(marksLayer, 0, 0);
    drawingContext.filter = "none";
    pop();
}

/**
 * Makes the marks button show the brush's current colour.
 */
function updateMarksButtonColour() {
    push();
    colorMode(HSB, 360, 100, 100, 100);
    buttons.marks.fill = color(
        user.fill.h,
        user.fill.s,
        user.fill.b,
        config.marks.alpha
    );
    pop();
}

/**
 * Moves a value up or down each call, reversing at its limits.
 * `track` is an object with an `up` flag that remembers the direction.
 */
function bounceValue(current, track, upStep, downStep, min, max) {
    if (track.up) {
        current += upStep;
        if (current >= max) track.up = false;
    } else {
        current -= downStep;
        if (current <= min) track.up = true;
    }
    return current;
}

/**
 * Shifts the brush's size, hue and brightness a little on each drag.
 */
function stepMarkStyle() {
    const m = config.marks;

    user.size = bounceValue(
        user.size, direction.size,
        m.size.growStep, m.size.shrinkStep, m.size.min, m.size.max
    );
    user.fill.h = bounceValue(
        user.fill.h, direction.hue,
        m.hue.step, m.hue.step, m.hue.min, m.hue.max
    );
    user.fill.b = bounceValue(
        user.fill.b, direction.brightness,
        m.brightness.step, m.brightness.step, m.brightness.min, m.brightness.max
    );
}

/**
 * Text: Draws every word, pulsing in scale around the centre of the canvas.
 */
function drawTextLayer() {
    const t = config.text;
    const s = map(
        sin(frameCount * t.scale.speed), -1, 1,
        t.scale.min, t.scale.max
    );

    push();
    drawingContext.filter = `blur(${t.blur}px)`; // only the text gets this
    translate(width / 2, height / 2);
    scale(s);
    for (const obj of textObjects) {
        drawText(obj);
    }
    drawingContext.filter = "none";
    pop();

    // Keep the list from growing forever
    if (textObjects.length > t.maxObjects) {
        textObjects.shift();
    }

    // Make the text button show the colour of the newest word
    const last = textObjects[textObjects.length - 1];
    if (last) {
        push();
        colorMode(RGB, 255);
        buttons.text.fill = color(last.fill.r, last.fill.g, last.fill.b, last.fill.a);
        pop();
    }
}

/**
 * Adds a word at a random spot. Positions are stored relative to the
 * canvas centre, because drawTextLayer() translates to the centre first.
 */
function spawnText(word) {
    const t = config.text;
    const channel = () => random(t.channelChoices);

    textObjects.push({
        content: word,
        x: random(-width / 2, width / 2),
        y: random(-height / 2, height / 2),
        size: random(t.size.min, t.size.max),
        fill: { r: channel(), g: channel(), b: channel(), a: t.alpha },
        strokeWeight: t.strokeWeight,
        stroke: { r: channel(), g: channel(), b: channel(), a: t.alpha }
    });
}

/**
 * Draws one word.
 */
function drawText(t) {
    push();
    fill(t.fill.r, t.fill.g, t.fill.b, t.fill.a);
    stroke(t.stroke.r, t.stroke.g, t.stroke.b, t.stroke.a);
    strokeWeight(t.strokeWeight);
    textSize(t.size);
    textFont(config.text.font);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);
    text(t.content, t.x, t.y);
    pop();
}


/**
 * Recursive Tree: Sizes the tree by how far the mouse is from its origin, then draws the
 * saved trees and the live one.
 */
function drawTrees() {
    const t = config.tree;

    push();
    stroke(...t.stroke);

    const d = dist(mouseX, mouseY, origin.x, origin.y);
    const target = constrain(d / t.reach, 0, 1);
    distFromOrigin = lerp(distFromOrigin, target, t.easing);

    armLength = map(distFromOrigin, 0, 1, t.armLength.min, t.armLength.max);
    spread = map(distFromOrigin, 0, 1, t.spread.min, t.spread.max);

    for (const saved of savedTrees) {
        drawTree(saved.armLength, saved.spread);
    }
    drawTree(armLength, spread);
    pop();
}

/**
 * Draws one tree: several arms spaced evenly around the origin.
 */
function drawTree(len, spr) {
    const t = config.tree;

    for (let i = 0; i < t.arms; i++) {
        push();
        translate(origin.x, origin.y);
        rotate(i * t.armAngle);
        branch(len, t.maxDepth, spr);
        pop();
    }
}

/**
 * Draws a branch, then calls itself for two smaller branches at its tip.
 */
function branch(len, depth, spr) {
    if (depth === 0) return;

    const ratio = config.tree.childRatio;

    line(0, 0, 0, -len);
    translate(0, -len);

    // right
    push();
    rotate(spr);
    branch(len * ratio.right, depth - 1, spr);
    pop();

    // left
    push();
    rotate(-spr);
    branch(len * ratio.left, depth - 1, spr);
    pop();
}

/**
 * Keeps a copy of the live tree's shape, dropping the oldest if needed.
 */
function saveTree() {
    savedTrees.push({ armLength, spread });
    if (savedTrees.length > config.tree.maxSaved) {
        savedTrees.shift();
    }
}

/**
 * Camera: Draws the webcam, blurred by the slider's current value.
 */
function drawCamera() {
    push();
    drawingContext.filter = `blur(${blurValue}px)`;
    tint(255, config.camera.tintAlpha);
    image(webcam, 0, 0, width, height);
    drawingContext.filter = "none";
    pop();
}

/**
 * Draws the slider handle.
 */
function drawBlurSlider() {
    const s = config.slider;
    const handleX = map(blurValue, 0, s.valueMax, s.minX, s.maxX);

    push();
    noStroke();
    fill(...s.handleFill);
    ellipse(handleX, s.y, s.radius * 2);
    pop();
}

/**
 * Sets the blur from the mouse's position along the slider.
 */
function updateBlurSlider() {
    const s = config.slider;
    const x = constrain(mouseX, s.minX, s.maxX);
    blurValue = map(x, s.minX, s.maxX, 0, s.valueMax);
}

/**
 * Returns true if the mouse is over the slider's track.
 */
function overSlider() {
    const s = config.slider;
    return (
        abs(mouseY - s.y) < s.hitHalfHeight &&
        mouseX >= s.minX - s.hitPaddingX &&
        mouseX <= s.maxX + s.hitPaddingX
    );
}

/**
 * Input: Starts a slider drag, or toggles whichever button is hovered.
 */
function mousePressed() {
    if (overSlider()) {
        sliderDragging = true;
        updateBlurSlider();
        return;
    }

    for (const o of options) {
        if (o.hovered) {
            o.selected = !o.selected;
        }
    }
}

/**
 * Drags the slider, or shifts the brush's style while drawing.
 */
function mouseDragged() {
    if (sliderDragging) {
        updateBlurSlider();
        return;
    }
    stepMarkStyle();
}

function mouseReleased() {
    sliderDragging = false;
}

/**
 * A click anywhere that isn't the slider or a button keeps a copy of the tree.
 */
function mouseClicked() {
    if (overSlider() || overAnyButton()) return;
    saveTree();
}

/**
 * Typing a letter spawns its word (when the text layer is on).
 * Enter clears all of the words.
 */
function keyPressed() {
    if (!buttons.text.selected) return;

    if (key === "Enter") {
        textObjects.length = 0;
        return;
    }

    const word = config.words[key.toLowerCase()];
    if (word) {
        spawnText(word);
    }
}
