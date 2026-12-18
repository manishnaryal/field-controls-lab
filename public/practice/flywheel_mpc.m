function [volts, solveSeconds, exitFlag] = flywheel_mpc(input)
% FLYWHEEL_MPC One control step for the Field Controls Lab AT1 flywheel.
% Standalone GNU Octave example using the built-in qp solver. Simulation only.
% Related reading for this course example:
% AT1, ch. 7. İbrahim Beklan Küçükdemiral, Model Predictive Control:
% From Foundations to Advanced Topics. https://zenodo.org/records/19310682
% F4. Tyler Veness, Controls Engineering in the FIRST Robotics Competition.
% https://github.com/calcmogul/controls-engineering-in-frc
% input is [speed_in_radians_per_second, tick_index_starting_at_zero].
% Add the file directory to the Octave path, then start with speed = 0.
% Each call advances the controller by one sample of 0.02 seconds.
% Feed its output into the plant with A=exp(-0.1), B=4*(1-A), C=1, D=0.
% No estimator or delay. Constraints and cost match browser lab defaults.
% Run tests/check_flywheel.m from the repository root for a closed-loop check.

assert(isfloat(input) && isreal(input) && isvector(input) && ...
    numel(input)==2 && all(isfinite(input(:))), 'Expected a finite [speed, tick] vector.');
speed = double(input(1));
tick = double(input(2));
assert(tick>=0 && tick==fix(tick), 'Tick must be a nonnegative integer.');
a = exp(-.1);
b = 4*(1-a);
N = 8;
M = 5;
vmax = 8;
xmax = 20;
assert(abs(speed)<=xmax+1e-6, 'Start inside the speed constraint.');
clockStart = tic;
D = zeros(N,M);
Gamma = zeros(N,M);
phi = a.^(1:N)';
row = zeros(1,M);
for i = 1:N
    D(i,min(i,M)) = 1;
    row = a*row + b*D(i,:);
    Gamma(i,:) = row;
end
indices = tick + (0:N)';
r = max(0,min(24,min(.8*indices,.8*(90-indices))));
ff = (r(2:end) - a*r(1:end-1))/b;
H = Gamma'*Gamma + .25*(D'*D);
f = Gamma'*(phi*speed-r(2:end)) - .25*D'*ff;
G = [Gamma; -Gamma];
h = [xmax-phi*speed; xmax+phi*speed];
lim = vmax*ones(M,1);
% qp takes two-sided inequalities, with no lower bound on G*U.
[U,~,status] = qp(zeros(M,1),H,f,[],[],-lim,lim,-inf(size(h)),G,h);
exitFlag = double(status.info == 0);
solveSeconds = toc(clockStart);
if exitFlag > 0 && all(isfinite(U)) && all(G*U <= h+1e-6) && all(abs(U)<=lim+1e-6)
    volts = U(1);
else
    % For this nominal scalar model zero input keeps the speed inside the box.
    volts = 0;
    exitFlag = min(exitFlag,-1);
end
end
