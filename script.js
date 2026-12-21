
console.log("Initialised");

const canvas = document.getElementById("trajectoryCanvas");
const ctx = canvas.getContext("2d");

let animationTime = 0;
let trajectoryPoints = [];
let animationId = null;
let previousTimestamp = null;

const margin = {
    left: 70,
    right: 30,
    top: 30,
    bottom: 60
};

let plotWidth;
let plotHeight;

const animationSpeed = 1;

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width;
    canvas.height = rect.height;

    plotWidth = canvas.width - margin.left - margin.right;
    plotHeight = canvas.height - margin.top - margin.bottom;
}

function getInterval(value) {
    const power = Math.floor(Math.log10(value));
    const magnitude = Math.pow(10, power);
    const normalised = value / magnitude;

    let determiner;

    if (normalised <= 1) {
        determiner = 1;
    }
    else if (normalised <= 2) {
        determiner = 2;
    }
    else if (normalised <= 5) {
        determiner = 5;
    }
    else {
        determiner = 10;
    }

    return determiner * magnitude;
}

function convertX(x, xScale) {
    return margin.left + (x * xScale);
}

function convertY(y, yScale) {
    return canvas.height - margin.bottom - (y * yScale);
}

function drawGraph(graphLimits, xInterval, yInterval, xScale, yScale) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#a1a1aa";
    ctx.lineWidth = 1;

    for (let x = 0; x <= graphLimits.xMax + 0.000001; x += xInterval) {
        const pixelX = convertX(x, xScale);

        ctx.beginPath();
        ctx.moveTo(pixelX, margin.top);
        ctx.lineTo(pixelX, canvas.height - margin.bottom);
        ctx.stroke();
    }

    for (let y = 0; y <= graphLimits.yMax + 0.000001; y += yInterval) {
        const pixelY = convertY(y, yScale);

        ctx.beginPath();
        ctx.moveTo(margin.left, pixelY);
        ctx.lineTo(canvas.width - margin.right, pixelY);
        ctx.stroke();
    }

    ctx.fillStyle = "#263449";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (let x = 0; x <= graphLimits.xMax + 0.000001; x += xInterval) {
        const pixelX = convertX(x, xScale);

        ctx.fillText(
            Number(x.toPrecision(6)).toString(),
            pixelX,
            canvas.height - margin.bottom + 10
        );
    }

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let y = yInterval; y <= graphLimits.yMax + 0.000001; y += yInterval) {
        const pixelY = convertY(y, yScale);

        ctx.fillText(
            Number(y.toPrecision(6)).toString(),
            margin.left - 10,
            pixelY
        );
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    ctx.fillText(
        "Horizontal Distance (m)",
        margin.left + plotWidth / 2,
        canvas.height - 25
    );

    ctx.save();

    ctx.translate(20, margin.top + plotHeight / 2);
    ctx.rotate(-Math.PI / 2);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText("Vertical Height (m)", 0, 0);

    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(margin.left, canvas.height - margin.bottom);
    ctx.lineTo(canvas.width - margin.right, canvas.height - margin.bottom);

    ctx.strokeStyle = "#263449";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, canvas.height - margin.bottom);

    ctx.strokeStyle = "#263449";
    ctx.lineWidth = 2;
    ctx.stroke();
}

function drawTrajectory() {
    if (trajectoryPoints.length < 2) {
        return;
    }

    ctx.beginPath();

    ctx.moveTo(
        trajectoryPoints[0].x,
        trajectoryPoints[0].y
    );

    for (let i = 1; i < trajectoryPoints.length; i++) {
        ctx.lineTo(
            trajectoryPoints[i].x,
            trajectoryPoints[i].y
        );
    }

    ctx.strokeStyle = "rgba(190, 35, 35, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
}

function animProjectile(
    timestamp,
    graphLimits,
    xInterval,
    yInterval,
    xScale,
    yScale,
    flightTime,
    Hvelocity,
    Vvelocity,
    height,
    gravity
) {
    if (previousTimestamp === null) {
        previousTimestamp = timestamp;
    }

    const elapsed = Math.min(
        (timestamp - previousTimestamp) / 1000,
        0.05
    );

    previousTimestamp = timestamp;

    animationTime += elapsed * animationSpeed;

    if (animationTime >= flightTime) {
        animationTime = flightTime;
    }

    const projectileX = Hvelocity * animationTime;

    let projectileY =
        height +
        Vvelocity * animationTime -
        0.5 * gravity * animationTime ** 2;

    if (animationTime >= flightTime) {
        projectileY = 0;
    }

    const pixelX = convertX(projectileX, xScale);
    const pixelY = convertY(projectileY, yScale);

    drawGraph(
        graphLimits,
        xInterval,
        yInterval,
        xScale,
        yScale
    );

    trajectoryPoints.push({
        x: pixelX,
        y: pixelY
    });

    drawTrajectory();

    ctx.beginPath();
    ctx.arc(pixelX, pixelY, 6, 0, Math.PI * 2);

    ctx.fillStyle = "#c7de17";
    ctx.fill();

    if (animationTime < flightTime) {
        animationId = requestAnimationFrame((nextTimestamp) => {
            animProjectile(
                nextTimestamp,
                graphLimits,
                xInterval,
                yInterval,
                xScale,
                yScale,
                flightTime,
                Hvelocity,
                Vvelocity,
                height,
                gravity
            );
        });
    }
    else {
        animationId = null;
        previousTimestamp = null;
        console.log("Simulation completed.");
    }
}

const Simulate = document.getElementById("Simulate");

Simulate.addEventListener("click", function () {
    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    animationTime = 0;
    trajectoryPoints = [];
    previousTimestamp = null;

    const velocity = Number(document.getElementById("velocity").value);
    const angle = Number(document.getElementById("launchtheta").value);
    const height = Number(document.getElementById("InitialHeight").value);
    const gravity = Number(document.getElementById("gravity").value);

    if (
        !Number.isFinite(velocity) ||
        !Number.isFinite(angle) ||
        !Number.isFinite(height) ||
        !Number.isFinite(gravity) ||
        velocity <= 0 ||
        angle < 0 ||
        angle > 90 ||
        height < 0 ||
        gravity <= 0
    ) {
        alert("Please enter valid simulation parameters.");
        return;
    }

    const angleRad = angle * (Math.PI / 180);

    const Hvelocity = velocity * Math.cos(angleRad);
    const Vvelocity = velocity * Math.sin(angleRad);

    const flightTime =
        (
            Vvelocity +
            Math.sqrt(Vvelocity ** 2 + 2 * gravity * height)
        ) / gravity;

    const maxHeight =
        height + (Vvelocity ** 2) / (2 * gravity);

    const Hrange = Hvelocity * flightTime;

    if (flightTime <= 0 || maxHeight <= 0 || Hrange <= 0) {
        alert("These parameters do not produce a visible trajectory.");
        return;
    }

    const xInterval = getInterval(Hrange / 10);
    const yInterval = getInterval(maxHeight / 10);

    const graphLimits = {
        xMin: 0,
        xMax: Math.ceil(Hrange / xInterval) * xInterval,
        yMin: 0,
        yMax: Math.ceil(maxHeight / yInterval) * yInterval
    };

    const xScale = plotWidth / graphLimits.xMax;
    const yScale = plotHeight / graphLimits.yMax;

    drawGraph(
        graphLimits,
        xInterval,
        yInterval,
        xScale,
        yScale
    );

    document.getElementById("maxHeight").textContent =
        maxHeight.toFixed(4);

    document.getElementById("range").textContent =
        Hrange.toFixed(4);

    document.getElementById("flight").textContent =
        flightTime.toFixed(4);

    animationId = requestAnimationFrame((timestamp) => {
        animProjectile(
            timestamp,
            graphLimits,
            xInterval,
            yInterval,
            xScale,
            yScale,
            flightTime,
            Hvelocity,
            Vvelocity,
            height,
            gravity
        );
    });

    console.log("Graph Limits:", graphLimits);
    console.log("Horizontal Velocity:", Hvelocity);
    console.log("Vertical Velocity:", Vvelocity);
    console.log("Flight Time:", flightTime);
    console.log("Maximum Height:", maxHeight);
    console.log("Horizontal Range:", Hrange);
});

resizeCanvas();
