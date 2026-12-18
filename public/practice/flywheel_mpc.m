function [volts, solveSeconds, exitFlag] = flywheel_mpc(input)
% FLYWHEEL_MPC One control step for the Field Controls Lab AT1 flywheel.
% Requires MATLAB and Optimization Toolbox (quadprog). Simulation only.
% input is [speed_in_radians_per_second, tick_index_starting_at_zero].
% For Simulink, mux speed and tick into an Interpreted MATLAB Function
% block with expression flywheel_mpc(u). Output width 1. Sample time 0.02.
% Feed its output into the plant with A=exp(-0.1), B=4*(1-A), C=1, D=0.
% No estimator or delay. Constraints and cost match browser lab defaults.
% Offline check in MATLAB:
% x=0; for k=0:99, [v,t,f]=flywheel_mpc([x,k]); assert(f>0)
% x=exp(-.1)*x+4*(1-exp(-.1))*v; assert(abs(x)<=20+1e-6); end

assert(numel(input)==2 && all(isfinite(input(:))));
speed = input(1);
tick = round(input(2));
a = exp(-.1);
b = 4*(1-a);
N = 8;
M = 5;
vmax = 8;
xmax = 20;
assert(abs(speed)<=xmax+1e-6, 'Start inside the speed constraint.');
persistent opts
if isempty(opts)
    opts = optimoptions('quadprog','Algorithm','active-set','Display','off');
end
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
[U,~,exitFlag] = quadprog(H,f,G,h,[],[],-lim,lim,zeros(M,1),opts);
solveSeconds = toc(clockStart);
if exitFlag > 0 && all(isfinite(U)) && all(G*U <= h+1e-6) && all(abs(U)<=lim+1e-6)
    volts = U(1);
else
    % For this nominal scalar model zero input keeps the speed inside the box.
    volts = 0;
    exitFlag = min(exitFlag,-1);
end
end
