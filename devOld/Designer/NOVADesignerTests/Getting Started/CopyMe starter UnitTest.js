// IMPORTS:
/// <reference path="../ThirdParty References.ts" />
// Include all TypeScript files needed to support the file you are testing
// and of course the file you are testing. You can skip files in \ThirdParty.
// THE ACTUAL UNIT TO TEST:
// /// <reference path="../../NOVADesigner/Scripts/...folders.../FileToInclude.ts" />
// OR
// /// <reference path="C:\\Engineering\\CloudX\\NOVA\\trunk\\Designer\\NOVADesigner\\Scripts\\...folders...\FileToInclude.ts" />
// NOTE: relative paths start at the location of the nearest Chutzpah.json file
// Always verify that the files were loaded by checking for members that it contains
QUnit.test('[Class or file name]:__Verify', function (assert) {
    assert.ok(window['jQuery'] !== undefined, 'Load jquery failed');
    assert.ok(window['MyClass'] !== undefined, 'Load MyClass failed');
});
// A module allows multiple tests to share the same data setup. It is NOT required
// and there can be multiple modules per file. It applies to all unit tests
// between it and the next module in the file.
// Each time a test is run, the nearest module above it will have its beforeEach function
// run. Attach your data to 'this' and in the test, access it on 'this'.
// The module name pattern used here allows for easier grouping in Test Explorer
// and avoids duplicate names across files.
// https://api.qunitjs.com/QUnit.module/
QUnit.module('[Class or file name]:[module name]', {
    beforeEach: function () {
        // Attach settings to 'this'.
        // The unit tests that file can access 'this' with the values.
        this.data_1 = 'hello world';
    },
    afterEach: function () {
        // for disposal of resources
    }
});
// Basic test method. 
// https://api.qunitjs.com/category/test/
// https://api.qunitjs.com/category/assert/
QUnit.test("[test name]", function (assert) {
    // NOTE: If you try to use 'let' instead of 'var', 
    // expect 'Global Failure' instead of the test name in Test Explorer.
    var c = { result: "hello world" };
    assert.equal(c.result, this.data_1, "result mismatch");
});
//# sourceMappingURL=CopyMe starter UnitTest.js.map