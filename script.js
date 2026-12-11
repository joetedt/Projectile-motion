console.log("Initialised");

const canvas = document.getElementById("trajectoryCanvas");
const ctx = canvas.getContext("2d");
canvas.width = canvas.clientWidth;
canvas.height = canvas.clientHeight;
let animationTime = 0;
const timeStep = 0.016;
let trajectoryPoints = [];
let animationId;



const margin = {
    left: 70,
    right: 30,
    top: 30,
    bottom: 60
};

const plotWidth = canvas.width - margin.left - margin.right;
const plotHeight = canvas.height - margin.top - margin.bottom;

function getInterval(value){
    const power = Math.floor(Math.log10(value));
    console.log("Power:", power);
    const magnitude = Math.pow(10, power);
    console.log("Magnitude:", magnitude);
    const normalised = value / magnitude;
    console.log("Normalised:", normalised);
    let determiner;
    if (normalised <= 1){
        determiner = 1;
    }
    else if (normalised <= 2){
        determiner = 2;
    }
    else if (normalised <= 5){
        determiner = 5;
    }
    else {
        determiner = 10;
    }

    return determiner * magnitude;
}

function convertX(x, xScale){
    return margin.left + (x * xScale);
}

function convertY(y,yScale){
    return canvas.height - margin.bottom - (y*yScale);
}

function drawGraph(graphLimits,xInterval,yInterval, xScale, yScale){

    ctx.clearRect(0,0,canvas.clientWidth, canvas.height);

    for( let x = 0; x <= graphLimits.xMax; x+=xInterval){
        const pixelX = convertX(x, xScale);
        ctx.beginPath();
        ctx.moveTo(pixelX, margin.top);
        ctx.lineTo(pixelX, canvas.height - margin.bottom);
        ctx.strokeStyle= "#787878";
        ctx.lineWidth = 1;
        ctx.stroke();
    }


    for( let y = 0; y <= graphLimits.yMax; y+=yInterval){
        const pixelY = convertY(y, yScale);
        ctx.beginPath();
        ctx.moveTo(margin.left, pixelY);
        ctx.lineTo(canvas.width - margin.right, pixelY);
        ctx.strokeStyle= "#787878";
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    

    ctx.fillStyle = "#000000";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (let x = 0; x <= graphLimits.xMax; x+=xInterval) {
        const pixelX = convertX(x,xScale);
        ctx.fillText(
            x.toString(),
            pixelX,
            canvas.height - margin.bottom + 10
        );
    }

    ctx.textALign = "right";
    ctx.textBaseline = "middle";

    for (let y = yInterval; y <= graphLimits.yMax; y+=yInterval){
        
        const pixelY = convertY(y, yScale);

        ctx.fillText(
            y.toString(),
            margin.left - 10,
            pixelY
        );
        
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    ctx.fillText(
        "Horizontal Distance (m)",
        margin.left + plotWidth/ 2,
        canvas.height - 25
    );

    ctx.save();
    ctx.translate(20,margin.top + plotHeight/2);

    ctx.rotate(-Math.PI /2);

    ctx.textAlign = "center";

    ctx.fillText(" Vertical Height (m)", 0 , 0);    
    ctx.restore();

    ctx.beginPath();

    ctx.moveTo(
        margin.left,
        canvas.height - margin.bottom
    );

    ctx.lineTo(
        canvas.width - margin.right,
        canvas.height - margin.bottom
    );

    ctx.strokeStyle = "#000000";

    ctx.lineWidth = 2;

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(
        margin.left,
        margin.top
    );

    ctx.lineTo(
        margin.left,
        canvas.height - margin.bottom
    );

    ctx.strokeStyle="#000000";

    ctx.linewidth = 2;

    ctx.stroke();

    console.log("Y max", graphLimits.yMax);
    console.log("Y Interval", yInterval);
    console.log("Y scale", yScale);
    console.log("Plot Height", plotHeight);
}

function animProjectile(graphLimits,xInterval,yInterval,xScale, yScale,flightTime,Hvelocity, Vvelocity, height){

    ctx.clearRect(0,0, canvas.Width,canvas.height);
    drawGraph(graphLimits, xInterval, yInterval, xScale, yScale);
    animationTime += timeStep;

    if ( animationTime >= flightTime){
        animationTime = flightTime;
    }

    let projectileX = Hvelocity * animationTime;

    let projectileY = height + Vvelocity * animationTime - 0.5 * gravity * animationTime ** 2;
    if (animationTime >= flightTime){
        projectileY = 0;
    }
    let pixelX = convertX(projectileX, xScale);
    let pixelY = convertY(projectileY, yScale);

    trajectoryPoints.push({
        x:pixelX,
        y:pixelY
    });

    drawTrajectory();

    ctx.beginPath();
    ctx.arc(pixelX,pixelY,6,0, Math.PI * 2);
    ctx.fillStyle = "#c7de17";
    ctx.fill();

    if (animationTime < flightTime){
        animationId = requestAnimationFrame(animProjectile);
    }


}

function drawTrajectory(){
    if(trajectoryPoints.length < 2){
        return;
    }

    ctx.beginPath();
    ctx.moveTo(
        trajectoryPoints[0].x,
        trajectoryPoints[0].y
    );
    for ( let i = 1; i < trajectoryPoints.length; i++){
        ctx.lineTo(
            trajectoryPoints[i].x,
            trajectoryPoints[i].y
        );
    }

    ctx.strokeStyle = "rgba(229, 22, 22, 0.53)";
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.stroke();
}

const Simulate = document.getElementById("Simulate");
Simulate.addEventListener("click", function() {

    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    animationTime = 0;
    trajectoryPoints = [];
    let velocity = Number(document.getElementById("velocity").value);
    let angle = Number(document.getElementById("launchtheta").value);
    let height = Number(document.getElementById("InitialHeight").value);
    let gravity = Number(document.getElementById("gravity").value);

    let angleRad = angle * (Math.PI / 180);

    let Hvelocity = velocity * Math.cos(angleRad);
    let Vvelocity = velocity * Math.sin(angleRad);
    let flightTime = (Vvelocity + Math.sqrt(Vvelocity**2 + 2*gravity*height)) / gravity;
    let maxHeight = height + (Vvelocity**2)/ (2*gravity);
    let Hrange = Hvelocity * flightTime;

    const xInterval = getInterval(Hrange/10);
    const yInterval = getInterval(maxHeight/10);

    const graphLimits = {
        xMin: 0,
        xMax: Hrange,
        yMin: 0,
        yMax: maxHeight  
    }

    graphLimits.xMax = Math.ceil(Hrange/ xInterval) * xInterval;
    graphLimits.yMax = Math.ceil(maxHeight/ yInterval) * yInterval;

    const xScale = plotWidth / graphLimits.xMax;
    const yScale = plotHeight / graphLimits.yMax;

    drawGraph(graphLimits,xInterval,yInterval,xScale,yScale);

    animProjectile(graphLimits, xInterval, yInterval,xScale,yScale,flightTime, Hvelocity, Vvelocity, height);

    console.log("X:", convertX(0, xScale));
    console.log("Y:", convertY(0, yScale));



    console.log("GraphLimits:", graphLimits);
    console.log("X interval:", xInterval);
    console.log("Y interval:", yInterval);

    console.log("Horizontal Velocity:", Hvelocity);
    console.log("Vertical Velocity:", Vvelocity );
    console.log("Flight Time", flightTime);
    console.log("Maximum Height:", maxHeight);
    console.log("Horizontal Range:", Hrange);

    document.getElementById("maxHeight").textContent = maxHeight.toFixed(4);
    document.getElementById("range").textContent = Hrange.toFixed(4);
    document.getElementById("flight").textContent = flightTime.toFixed(4);

});