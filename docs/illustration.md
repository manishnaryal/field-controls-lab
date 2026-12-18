# Course banner

The [banner diagram](../public/step-response.svg) plots a unit step applied to the transfer function 25 / (s² + 2s + 25). The horizontal scale is 128 drawing units per second. The vertical scale is 132 drawing units per unit of output. The dashed line traces the target. The circles mark the first six extrema of the underdamped response.

The curve uses the same [response calculation](../lib/simulations/classical.ts) as the root locus lesson. The diagram consists of vector paths, markers, gradients and a generated sample series. It needs no external image, font or service. Run `npm run export:diagram` to rebuild it from the [drawing script](../scripts/export-diagram.ts).
