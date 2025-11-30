// CODE DISABLED. Needs to be moved into InteractionDesignerUITests and fixed

/*  * Evaluation of rules defined by QueryBuilder Tests */
/**
 * ======== A Handy Little QUnit Reference ========
 * http://docs.jquery.com/QUnit
 * Test methods:
 *   expect(numAssertions)
 *   stop(increment)
 *   start(decrement)
 * Test assertions:
 *   ok(value, [message])
 *   equal(actual, expected, [message])
 *   notEqual(actual, expected, [message])
 *   deepEqual(actual, expected, [message])
 *   notDeepEqual(actual, expected, [message])
 *   strictEqual(actual, expected, [message])
 *   notStrictEqual(actual, expected, [message])
 *   raises(block, [expected], [message])
 */
/*
(function ($) {
    $(function () {
        var system = $({}),
            delay = 100, // ms
            teardown;

        module("QBRuleEval.getrulestring test module", {
            setup: function () {
                // setup code here
                this.definitions = {
                    "price": "2.33",
                    "category" : "2"
                };
                this.rules_1 = {
                    "condition": "AND",
                    "rules": [
                      {
                          "id": "price",
                          "field": "price",
                          "type": "double",
                          "input": "text",
                          "operator": "less",
                          "value": "10.25"
                      },
                      {
                          "condition": "OR",
                          "rules": [
                            {
                                "id": "category",
                                "field": "category",
                                "type": "integer",
                                "input": "select",
                                "operator": "equal",
                                "value": "2"
                            },
                            {
                                "id": "category",
                                "field": "category",
                                "type": "integer",
                                "input": "select",
                                "operator": "equal",
                                "value": "1"
                            }
                          ]
                      }
                    ]
                };

                this.rules_3 = { "condition": "AND", "rules": [{ "id": "System CallType", "field": "System CallType", "type": "string", "input": "select", "operator": "equal", "value": "outgoing" }] };

            },
            teardown: function () {
                // teardown code here
            }
        });

        test("hello test", function (assert) {
            assert.ok(1 == "1", "Passed!");
        });

        QUnit.test("rules simple", function (assert) {
            assert.ok(this.rules_1.condition == "AND", "rules object check : condition");
            assert.ok(this.rules_1.rules[0].id == "price", "rules object check : id");
            assert.ok(this.rules_1.rules[1].condition == "OR", "rules object check : 1 condition");
            assert.ok(this.rules_1.rules[1].rules[0].id == "category", "rules object check : 1 0 id");
            assert.ok(this.rules_1.rules[1].rules[0].value == 2, "rules object check : 1 0 value");
            assert.ok(this.rules_1.rules[1].rules[1].id == "category", "rules object check : 1 1 id");
            assert.ok(this.rules_1.rules[1].rules[1].value == 1, "rules object check : 1 1 value");
        });

//        var ruleval = new QBRuleEval();
        QUnit.test("conditions", function (assert) {
            assert.ok(QBRuleEval.testCond() == false, "test cond");
        });

        QUnit.test("getrulestring", function (assert) {
            var rulestr = QBRuleEval.getrulestring(this.rules_1, "this.definitions");
            assert.equal(rulestr, '( (this.definitions["price"] < 10.25)  && ( (this.definitions["category"] == 2)  ||  (this.definitions["category"] == 1) ))', "rule string 1");
            var rules = eval(rulestr);
            assert.equal(rules, true, "evaluated string = true");
        });


        module("Eliza Rules 1 module", {
            setup: function () {
                // setup code here
                this.rules_2 = { "condition": "AND", "rules": [{ "id": "User Gender", "field": "User Gender", "type": "string", "input": "select", "operator": "equal", "value": "F" }] };
                this.rules_3 = {
                    "condition": "OR", "rules": [
                        { "id": "System CallType", "field": "System CallType", "type": "string", "input": "select", "operator": "equal", "value": "incoming" },
                        { "id": "him/her", "field": "him/her", "type": "string", "input": "select", "operator": "equal", "value": "M" }]
                };
                this.rules_4 = {
                    "condition": "AND", "rules": [
                        { "id": "User Gender", "field": "User Gender", "type": "string", "input": "select", "operator": "equal", "value": "M" },
                        {
                            "condition": "AND", "rules": [
                              { "id": "User IsIdentified", "field": "User IsIdentified", "type": "string", "input": "select", "operator": "equal", "value": "yes" },
                              { "id": "System CallType", "field": "System CallType", "type": "string", "input": "select", "operator": "equal", "value": "incoming" }]
                        }]
                };
                this.rules_5 = {
                    "condition": "OR", "rules": [
                        { "id": "User Gender", "field": "User Gender", "type": "string", "input": "select", "operator": "equal", "value": "M" },
                        {
                            "condition": "AND", "rules": [
                              { "id": "User IsIdentified", "field": "User IsIdentified", "type": "string", "input": "select", "operator": "equal", "value": "yes" },
                              { "id": "System CallType", "field": "System CallType", "type": "string", "input": "select", "operator": "equal", "value": "incoming" }]
                        },
                        {"id":"User IsProxy","field":"User IsProxy","type":"string","input":"select","operator":"equal","value":"no"}]};
                this.definitions = {
                    "User Gender": "M",
                    "category": "2",
                    "System CallType": "incoming",
                    "User IsIdentified": "yes",
                    "User IsProxy": "no",
                    "him/her": "M"

                };
            },
            teardown: function () {
                // teardown code here
            }
        });

        QUnit.test("getrulestring 1", function (assert) {
            var rulestr2 = QBRuleEval.getrulestring(this.rules_2, "this.definitions");
            assert.equal(rulestr2, ' (this.definitions["User Gender"] == "F") ', "rule string 2");
            var rules2 = eval(rulestr2);
            assert.equal(rules2, false, "evaluated string = false");

            var rulestr3 = QBRuleEval.getrulestring(this.rules_3, "this.definitions");
            assert.equal(rulestr3, "( (this.definitions[\"System CallType\"] == \"incoming\")  ||  (this.definitions[\"him/her\"] == \"M\") )", "rule string 3");
            var rules3 = eval(rulestr3);
            assert.equal(rules3, true, "evaluated string = true");

            var rulestr4 = QBRuleEval.getrulestring(this.rules_4, "this.definitions");
            assert.equal(rulestr4, "( (this.definitions[\"User Gender\"] == \"M\")  && ( (this.definitions[\"User IsIdentified\"] == \"yes\")  &&  (this.definitions[\"System CallType\"] == \"incoming\") ))", "rule string 4");
            var rules4 = eval(rulestr4);
            assert.equal(rules4, true, "evaluated string = false");

            var rulestr5 = QBRuleEval.getrulestring(this.rules_5, "this.definitions");
            assert.equal(rulestr5, "( (this.definitions[\"User Gender\"] == \"M\")  || ( (this.definitions[\"User IsIdentified\"] == \"yes\")  &&  (this.definitions[\"System CallType\"] == \"incoming\") ) ||  (this.definitions[\"User IsProxy\"] == \"no\") )", "rule string 5");
            var rules5 = eval(rulestr5);
            assert.equal(rules5, true, "evaluated string = true");
        });

        QUnit.test("getrulestring rule 3 eval definitions change", function (assert) {
            var mydefinitions = (JSON.parse(JSON.stringify(this.definitions)));
            var rulestr = QBRuleEval.getrulestring(this.rules_3, "mydefinitions");
            assert.equal(rulestr, "( (mydefinitions[\"System CallType\"] == \"incoming\")  ||  (mydefinitions[\"him/her\"] == \"M\") )", "rule string 3");
            var rules = eval(rulestr);
            assert.equal(rules, true, "evaluated rules = true");

            mydefinitions["him/her"] = "F";
            rulestr = QBRuleEval.getrulestring(this.rules_3, "mydefinitions");
            rules = eval(rulestr);
            assert.equal(rules, true, "evaluated rules = true");

            mydefinitions["System CallType"] = "outgoing";
            rulestr = QBRuleEval.getrulestring(this.rules_3, "mydefinitions");
            rules = eval(rulestr);
            assert.equal(rules, false, "evaluated rules = false");

        });


//        this.rules_5 = {
//                    "condition": "OR", "rules": [
//                        { "id": "User Gender", "field": "User Gender", "type": "string", "input": "select", "operator": "equal", "value": "M" },
//                        {
//                            "condition": "AND", "rules": [
//                              { "id": "User IsIdentified", "field": "User IsIdentified", "type": "string", "input": "select", "operator": "equal", "value": "yes" },
//                              { "id": "System CallType", "field": "System CallType", "type": "string", "input": "select", "operator": "equal", "value": "incoming" }]
//                        },
//                        {"id":"User IsProxy","field":"User IsProxy","type":"string","input":"select","operator":"equal","value":"no"}]};     
        QUnit.test("getrulestring rule 5 eval definitions change parentheses, precedence", function (assert) {
            var mydefinitions = (JSON.parse(JSON.stringify(this.definitions)));
            var rulestr = QBRuleEval.getrulestring(this.rules_5, "mydefinitions");
            assert.equal(rulestr, "( (mydefinitions[\"User Gender\"] == \"M\")  || ( (mydefinitions[\"User IsIdentified\"] == \"yes\")  &&  (mydefinitions[\"System CallType\"] == \"incoming\") ) ||  (mydefinitions[\"User IsProxy\"] == \"no\") )", "rule string 5");
            var rules = eval(rulestr);
            assert.equal(rules, true, "evaluated rules 1");

            mydefinitions["User Gender"] = "F";
            mydefinitions["User IsIdentified"] = "yes";             // test &&
            mydefinitions["System CallType"] = "incoming";          // test &&
            mydefinitions["User IsProxy"] = "yes";
            rulestr = QBRuleEval.getrulestring(this.rules_5, "mydefinitions");
            assert.equal(rulestr, "( (mydefinitions[\"User Gender\"] == \"M\")  || ( (mydefinitions[\"User IsIdentified\"] == \"yes\")  &&  (mydefinitions[\"System CallType\"] == \"incoming\") ) ||  (mydefinitions[\"User IsProxy\"] == \"no\") )", "rule string 5a");
            rules = eval(rulestr, "evaluated rules false");
            assert.equal(rules, true, "evaluated rules 2 nested AND");

            mydefinitions["User IsIdentified"] = "no";
            rules = eval(rulestr, "evaluated rules false");
            assert.equal(rules, false, "evaluated rules 3 nested AND");

            mydefinitions["User IsIdentified"] = "yes";
            rules = eval(rulestr, "evaluated rules false");
            assert.equal(rules, true, "evaluated rules 4 nested AND");

            mydefinitions["System CallType"] = "outgoing";
            rules = eval(rulestr, "evaluated rules false");
            assert.equal(rules, false, "evaluated rules 5 nested AND");

            mydefinitions["System CallType"] = "incoming";
            rules = eval(rulestr, "evaluated rules false");
            assert.equal(rules, true, "evaluated rules 6 nested AND");

            mydefinitions["System CallType"] = "outgoing";
            rules = eval(rulestr, "evaluated rules false");
            assert.equal(rules, false, "evaluated rules 7 nested AND");

            mydefinitions["User IsProxy"] = "no";                              
            rules = eval(rulestr, "evaluated rules false");
            assert.equal(rules, true, "evaluated rules 8  last OR");
        });

        QUnit.test("evalrules", function (assert) {
            var mydefinitions = (JSON.parse(JSON.stringify(this.definitions)));
            var ruleresult = QBRuleEval.evalrules(this.rules_5, mydefinitions);
            assert.equal(ruleresult, true, "result 1");

            mydefinitions["User Gender"] = "F";
            mydefinitions["User IsIdentified"] = "no";             // test &&
            mydefinitions["System CallType"] = "incoming";          // test &&
            mydefinitions["User IsProxy"] = "yes";
            ruleresult = QBRuleEval.evalrules(this.rules_5, mydefinitions);
            assert.equal(ruleresult, false, "result 2");

            mydefinitions["User IsIdentified"] = "yes";             // test &&
            ruleresult = QBRuleEval.evalrules(this.rules_5, mydefinitions);
            assert.equal(ruleresult, true, "result 3");
        });

        //   ------------------------------
        // --- QBFiltersFromDefinitions Tests
        module("QBFiltersFromDefinitions test module", {
            setup: function () {
                // setup code here
                this.definitions = {
                    "price": "2.33",
                    "category": "2"
                };
                this.appdefinitions = { "user euserid": { "$type": "Parameter", "SpokenAs": "LettersAndNumbers", "Size": 0, "Length": 0, "RetrieveFrom": "User.EUserId", "Name": "User EUserId" }, "user membernumber": { "$type": "Parameter", "SpokenAs": "LettersAndNumbers", "Size": 50, "Length": 50, "RetrieveFrom": "User.MemberNumber", "Name": "User MemberNumber" }, "user firstname": { "$type": "Parameter", "SpokenAs": "Name", "Size": 0, "Length": 0, "RetrieveFrom": "User.FirstName", "Name": "User FirstName" }, "user lastname": { "$type": "Parameter", "SpokenAs": "Name", "Size": 0, "Length": 0, "RetrieveFrom": ".User.LastName", "Name": "User LastName" }, "user dateofbirth": { "$type": "Parameter", "SpokenAs": "Date", "Size": 0, "Length": 0, "RetrieveFrom": ".User.DateOfBirth", "Name": "User DateOfBirth" }, "user age": { "$type": "Parameter", "SpokenAs": "Number", "Size": 10, "Length": 10, "RetrieveFrom": "User.Age", "Name": "User Age" }, "user primaryphone": { "$type": "Parameter", "SpokenAs": "PhoneNumber", "Size": 0, "Length": 0, "RetrieveFrom": "User.PrimaryPhone", "Name": "User PrimaryPhone" }, "user streetaddress1": { "$type": "Parameter", "SpokenAs": "Address", "Size": 0, "Length": 0, "RetrieveFrom": ".User.Address.StreetAddress1", "Name": "User StreetAddress1" }, "user streetaddress2": { "$type": "Parameter", "SpokenAs": "Address", "Size": 0, "Length": 0, "RetrieveFrom": ".User.Address.StreetAddress2", "Name": "User StreetAddress2" }, "user city": { "$type": "Parameter", "SpokenAs": "City", "Size": 20, "Length": 20, "RetrieveFrom": ".User.Address.City", "Name": "User City" }, "user state": { "$type": "Parameter", "SpokenAs": "State", "Size": 0, "Length": 0, "RetrieveFrom": ".User.Address.State", "Name": "User State" }, "user zipcode": { "$type": "Parameter", "SpokenAs": "ZipCode", "Size": 0, "Length": 0, "RetrieveFrom": ".User.Address.ZipCode", "Name": "User ZipCode" }, "user country": { "$type": "Parameter", "SpokenAs": "Country", "Size": 0, "Length": 0, "RetrieveFrom": ".User.Address.Country", "Name": "User Country" }, "user timeshift": { "$type": "Parameter", "SpokenAs": "Number", "Size": 0, "Length": 0, "RetrieveFrom": ".User.TimeShift", "Name": "User TimeShift" }, "user lineofbusiness": { "$type": "Variable", "ValueOptions": [], "Length": 0, "RetrieveFrom": ".User.LineOfBusiness", "Name": "User LineOfBusiness" }, "user gender": { "$type": "Variable", "ValueOptions": ["M", "F"], "Length": 1, "RetrieveFrom": ".User.Gender", "Name": "User Gender" }, "user isproxy": { "$type": "Variable", "ValueOptions": ["yes", "no"], "Length": 3, "RetrieveFrom": ".User.IsProxy", "Name": "User IsProxy" }, "user isidentified": { "$type": "Variable", "ValueOptions": ["yes", "no"], "Length": 3, "RetrieveFrom": ".User.IsIdentified", "Name": "User IsIdentified" }, "system matchingrecordsfound": { "$type": "Variable", "ValueOptions": ["yes", "no"], "Length": 3, "RetrieveFrom": null, "Name": "System MatchingRecordsFound" }, "system timeofday": { "$type": "Variable", "ValueOptions": ["AM", "PM"], "Length": 2, "RetrieveFrom": ".TimeOfDay", "Name": "System TimeOfDay" }, "system date": { "$type": "Parameter", "SpokenAs": "Date", "Size": 12, "Length": 12, "RetrieveFrom": ".DateAndTime", "Name": "System Date" }, "system messagecount": { "$type": "Parameter", "SpokenAs": "Number", "Size": 50, "Length": 50, "RetrieveFrom": ".Status.MessageCount", "Name": "System MessageCount" }, "system inboundnumber": { "$type": "Parameter", "SpokenAs": "PhoneNumber", "Size": 12, "Length": 12, "RetrieveFrom": ".Extension.Telco.TollFree", "Name": "System InboundNumber" }, "he/she": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "he", "F": "she" }, "Length": 3, "Name": "he/she" }, "him/her": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "him", "F": "her" }, "Length": 3, "Name": "him/her" }, "his/hers": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "his", "F": "hers" }, "Length": 4, "Name": "his/hers" }, "his/her": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "his", "F": "her" }, "Length": 3, "Name": "his/her" }, "he's/she's": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "he's", "F": "she's" }, "Length": 5, "Name": "he's/she's" }, "mr./ms.": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "Mr.", "F": "Ms." }, "Length": 3, "Name": "Mr./Ms." }, "man/woman": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "man", "F": "woman" }, "Length": 5, "Name": "man/woman" }, "boy/girl": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "boy", "F": "girl" }, "Length": 4, "Name": "boy/girl" }, "day/evening": { "$type": "Alternation", "VariableName": "System TimeOfDay", "Mappings": { "AM": "day", "PM": "evening" }, "Length": 7, "Name": "day/evening" }, "él/ella": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "él", "F": "ella" }, "Length": 4, "Name": "él/ella" }, "él/su": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "él", "F": "su" }, "Length": 2, "Name": "él/su" }, "de él/de ella": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "de él", "F": "de ella" }, "Length": 7, "Name": "de él/de ella" }, "sr./sra.": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "Sr.", "F": "Sra." }, "Length": 4, "Name": "Sr./Sra." }, "hombre/mujer": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "hombre", "F": "mujer" }, "Length": 6, "Name": "hombre/mujer" }, "niño/chica": { "$type": "Alternation", "VariableName": "User Gender", "Mappings": { "M": "niño", "F": "chica" }, "Length": 5, "Name": "niño/chica" }, "un buen día/una buena tarde": { "$type": "Alternation", "VariableName": "System TimeOfDay", "Mappings": { "AM": "un buen día", "PM": "una buena tarde" }, "Length": 15, "Name": "un buen día/una buena tarde" }, "system calltype": { "$type": "Variable", "ValueOptions": ["outgoing", "incoming"], "Length": 8, "RetrieveFrom": ".Call.Type", "Name": "System CallType" } };
            },
            teardown: function () {
                // teardown code here
            }
        });

        QUnit.test("QBFiltersFromDefinitions", function (assert) {
            var filters = QBFiltersFromDefinitions(this.appdefinitions);
            var filtersexpected = "[{\"id\":\"User LineOfBusiness\",\"label\":\"User LineOfBusiness\",\"type\":\"string\",\"input\":\"select\",\"values\":[],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"User Gender\",\"label\":\"User Gender\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"User IsProxy\",\"label\":\"User IsProxy\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"yes\",\"no\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"User IsIdentified\",\"label\":\"User IsIdentified\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"yes\",\"no\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"System MatchingRecordsFound\",\"label\":\"System MatchingRecordsFound\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"yes\",\"no\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"System TimeOfDay\",\"label\":\"System TimeOfDay\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"AM\",\"PM\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"he/she\",\"label\":\"he/she\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"him/her\",\"label\":\"him/her\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"his/hers\",\"label\":\"his/hers\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"his/her\",\"label\":\"his/her\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"he's/she's\",\"label\":\"he's/she's\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"Mr./Ms.\",\"label\":\"Mr./Ms.\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"man/woman\",\"label\":\"man/woman\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"boy/girl\",\"label\":\"boy/girl\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"day/evening\",\"label\":\"day/evening\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"AM\",\"PM\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"él/ella\",\"label\":\"él/ella\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"él/su\",\"label\":\"él/su\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"de él/de ella\",\"label\":\"de él/de ella\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"Sr./Sra.\",\"label\":\"Sr./Sra.\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"hombre/mujer\",\"label\":\"hombre/mujer\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"niño/chica\",\"label\":\"niño/chica\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"M\",\"F\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"un buen día/una buena tarde\",\"label\":\"un buen día/una buena tarde\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"AM\",\"PM\"],\"operators\":[\"equal\",\"not_equal\"]},{\"id\":\"System CallType\",\"label\":\"System CallType\",\"type\":\"string\",\"input\":\"select\",\"values\":[\"outgoing\",\"incoming\"],\"operators\":[\"equal\",\"not_equal\"]}]";
            assert.equal(JSON.stringify(filters), filtersexpected, "Filters 1");
        });
        //------------------------------------------------

        //   ------------------------------
        // --- AddUniqueIDs Tests
        module("AddUniqueIDs test module", {
            setup: function () {
                // setup code here
                this.rules_5 = {
                    "condition": "OR", "rules": [
                        { "id": "User Gender", "field": "User Gender", "type": "string", "input": "select", "operator": "equal", "value": "M" },
                        {
                            "condition": "AND", "rules": [
                              { "id": "User IsIdentified", "field": "User IsIdentified", "type": "string", "input": "select", "operator": "equal", "value": "yes" },
                              { "id": "System CallType", "field": "System CallType", "type": "string", "input": "select", "operator": "equal", "value": "incoming" }]
                        },
                        { "id": "User IsProxy", "field": "User IsProxy", "type": "string", "input": "select", "operator": "equal", "value": "no" }]
                };
            },
            teardown: function () {
                // teardown code here
            }
        });

        QUnit.test("AddUniqueIDs", function (assert) {
            var idList = [];
            AddUniqueIDs(this.rules_5, idList);
            var idListExpectd = [ "User Gender","User IsIdentified","System CallType","User IsProxy"];
            assert.deepEqual(idList, idListExpectd, "AddUniqueIDs 1");
        });
        //------------------------------------------------
    });
})(jQuery);
*/