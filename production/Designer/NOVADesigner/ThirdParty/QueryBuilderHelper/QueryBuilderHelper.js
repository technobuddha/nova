/**
 * Evaluation of rules defined by QueryBuilder 
 * http://mistic100.github.io/jQuery-QueryBuilder/
 *
 */

//if (typeof jQuery !== 'undefined') {
//    (function ($, undefined) {

        var QBRuleEval = 
        {

            Operators: {
                'equal': ' == ',
                'not equal': ' != ',
                'less': ' < ',
                'bigger': ' > '
            },
            Conditions: {
                AND: ' && ',
                OR: " || "
            },
            QBRuleEval: function (){
                var a = 1;
            },
            testCond: function(){
                var cond = "OR";
                var a = this.Conditions[cond];
                var b = this.Operators['not equal'];
                return a == '||' && b == '!=';
            },
            evalrules: function (rules, datadir) {
                rulestr = QBRuleEval.getrulestring(rules, 'datadir');
                rulesresult = eval(rulestr);
                return rulesresult;
            },

            getrulestring: function (rule, dataDict) {
                var str = '';
                var cond = '&&';
                if (rule.hasOwnProperty('condition')) {
                    cond = this.Conditions[rule.condition];
                }
                if (rule.hasOwnProperty('rules')) {
                    str = rule.rules.length > 1 ? '(' : '';
                    for (var i = 0, l = rule.rules.length; i < l; i++) {
                        if (!rule.rules[i].hasOwnProperty('condition')) {
                            var op = this.Operators[rule.rules[i].operator];
                            var value = '';
                            switch (rule.rules[i].type) {
                                case "string":
                                    value = '"' + rule.rules[i].value + '"';
                                    break;
                                case "integer":
                                case "double":
                                default:
                                    value = rule.rules[i].value;
                            }
                            //str = str + (i > 0 ? cond : '') +  ' (' + rule.rules[i].field + op + rule.rules[i].value + ') ';
                            str = str + (i > 0 ? cond : '') +  ' (' + dataDict + '["' + rule.rules[i].field + '"]' + op + value + ') ';
                        }
                        else {
                            str = str + (i > 0 ? cond : ' ') +  this.getrulestring(rule.rules[i], dataDict);
                        }
                    }
                }
                if(rule.rules.length > 1) str = str + ')';
                return str;
            },

            //operator: function (op) {
            //    var ret = '';
            //    switch (op) {
            //        case 'equal': ret = '='; break;
            //        case 'not equal': ret = '!='; break;
            //        default: ret = 'ERROR';
            //    }
            //    return ret;
            //},

            //rulesMatch: function(actual, expected, message) {
            //    var ok = (function match(a, b){
            //        var ok = true;

            //        if (b.hasOwnProperty('data')) {
            //            if (!a.hasOwnProperty('data')) {
            //                ok = false;
            //            }
            //            else {
            //                ok = JSON.stringify(a.data) === JSON.stringify(b.data);
            //            }
            //        }

            //        if (b.hasOwnProperty('rules')) {
            //            if (!a.hasOwnProperty('rules')) {
            //                ok = false;
            //            }
            //            else {
            //                for (var i=0, l=a.rules.length; i<l; i++) {
            //                    if (b.rules[i]===undefined || !match(a.rules[i], b.rules[i])) {
            //                        ok = false;
            //                        break;
            //                    }
            //                }

            //                for (var i=0, l=b.rules.length; i<l; i++) {
            //                    if (a.rules[i]===undefined || !match(a.rules[i], b.rules[i])) {
            //                        ok = false;
            //                        break;
            //                    }
            //                }
            //            }

            //            ok&= a.condition == b.condition;
            //        }
            //        else if (a.hasOwnProperty('rules') && !b.hasOwnProperty('rules')) {
            //            ok = false;
            //        }
            //        else {
            //            if ($.isArray(a.value)) {
            //                ok&= $(a.value).not(b.value).length == 0 && $(b.value).not(a.value).length == 0;
            //            }
            //            else {
            //                ok&= a.value==b.value;
            //            }

            //            ok&= a.id==b.id && a.operator==b.operator;
            //        }

            //        return ok;
            //    }(actual, expected));

            //    this.push(ok, actual, expected, message);
            //}

        }

        //var operator =
        //{
        //    apply: function (val, obj) {
        //            return full;
        //    },

        //}

        function QBFiltersFromDefinitions(appdefs) {
            var qbFilterData = [];
            $.each
		    (appdefs,
			    function (i, v) {
			        switch (v.$type) {
			            case 'Parameter':
			                var a = 1;
			                break;
			            case 'Variable':
			                qbFilterData.push({
			                    id: v.Name,
			                    label: v.Name,
			                    type: 'string',
			                    input: 'select',
			                    values: v.ValueOptions,
			                    operators: ['equal', 'not_equal']
			                });
			                break;
			            case 'Alternation':
			                var valueMappings = [];
			                for (var item in v.Mappings) {
			                    valueMappings.push(item);
			                }
			                qbFilterData.push({
			                    id: v.Name,
			                    label: v.Name,
			                    type: 'string',
			                    input: 'select',
			                    values: valueMappings,
			                    operators: ['equal', 'not_equal']

			                });
			                break;
			            default:
			        } //switch
			    } // function 
            );
            return qbFilterData;
        }

        function AddUniqueIDs(rule, idList) {
            for (var i = 0, l = rule.rules.length; i < l; i++) {
                if (!rule.rules[i].hasOwnProperty('condition')) {
                    if ($.inArray(rule.rules[i].field, idList) == -1) idList.push(rule.rules[i].field);
                }
                else {
                    AddUniqueIDs(rule.rules[i], idList);
                }
            }
        }

//    })(jQuery);
//}
