# Engine baseline and first comparison

Baseline 7ca71df, seed 12345, full advance, AGM bypass for testing only. Three seasons: cash -19952, -49171, 122425; players 3235,3273,3239; state bytes 1797182,1866563,1881109; 2065ms in tool runtime.

Updated: {"seed":12345,"rows":[{"year":1992,"div":6,"cash":-28200,"players":3162,"bytes":1787746,"wealth":1000326,"europe":0},{"year":1993,"div":5,"cash":-61208,"players":3159,"bytes":1856484,"wealth":907984,"europe":3},{"year":1994,"div":4,"cash":-7719,"players":3157,"bytes":1888221,"wealth":840342,"europe":6}],"errors":[],"ms":3386,"ai":[-1933180,-11502,26668,75141,132326,331731,1388367]}

Run `node tests/headless.cjs index.html 12345 3`. Not a browser test. Only passive policy; AGM bypass is not a real player decision. Remaining: source-level sync for inline fixes, historical saves, long tests, European scheduling, international accounting, strategic policies, financial balance and full regression.
