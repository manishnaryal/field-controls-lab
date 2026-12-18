% Run from the project root with GNU Octave or MATLAB + Optimization Toolbox.
% When run via run(...), locate the controller relative to this file.
addpath(fullfile(fileparts(mfilename('fullpath')), '..', 'public', 'practice'));
speed = 0;
controls = zeros(100,1);
for tick = 0:99
    [volts, seconds, flag] = flywheel_mpc([speed, tick]);
    assert(flag > 0 && isfinite(seconds) && seconds >= 0);
    assert(isfinite(volts) && abs(volts) <= 8 + 1e-6);
    controls(tick+1) = volts;
    speed = exp(-.1)*speed + 4*(1-exp(-.1))*volts;
    assert(abs(speed) <= 20 + 1e-6);
    if tick == 40
        assert(abs(speed - 20) < 1e-5);
    end
end
assert(abs(speed) < 1e-4);
for edge = [-20,20]
    [volts, ~, flag] = flywheel_mpc([edge;0]);
    assert(flag > 0 && abs(volts) <= 8 + 1e-6);
end
invalid = {[], [1], [1 2 3], [NaN 0], [0 Inf], [0 -1], [0 .25], ...
    [20.1 0], [-20.1 0], [1i 0], '00'};
for i = 1:numel(invalid)
    rejected = false;
    try
        flywheel_mpc(invalid{i});
    catch
        rejected = true;
    end
    assert(rejected, 'Accepted invalid flywheel state.');
end
disp('Passed 100 flywheel steps, both boundary states and 11 invalid inputs.');
