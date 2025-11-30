/**
 * Evaluation of rules defined by ExpressionBuilder
 *
 */

//if (typeof jQuery !== 'undefined') {
//    (function ($, undefined) {

var EBEval =
{
    Operators: {
        'IS':                   '==',
        'ISNOT':                '!=',
        'GREATERTHAN':          '>',
        'LESSTHAN':	            '<',
        'GREATERTHANOREQUALTO':	'>=',
        'LESSTHANOREQUALTO':	'<=',
        'EMPTY':				'IS EMPTY',
        'NOTEMPTY':				'IS NOT EMPTY',
    },

    Conditions: {
        AND: ' && ',
        OR: " || "
    },

    CondConjunctions: {
        AND: ' && ',
        OR: " || "
    },

    evalrules: function (rules, dataDict) {
        rulestr = EBEval.getrulestring(rules, 'dataDict');	// 'dataDict' name must match parameter name to support eval.
	// expecting something like this for ConditionExpression:
	// (dataDict["Definition name"] == value)
        rulesresult = eval(rulestr);
        return rulesresult;
    },

    getrulestring: function (rule, dataDict) {
        var str = '';
        var cond = '||';    // only OR supported
        //if (rule.hasOwnProperty('ConditionOperator')) {
        //    cond = this.Conditions[rule.ConditionOperator];
        //}
        if (rule.hasOwnProperty('$type')) {
            switch (rule.$type) {
                case 'ConditionExpression':
                    {
                        str = rule.ConditionValues.length > 1 ? '(' : '';
                        var op = this.Operators[rule.ConditionOperator];
                        for (var i = 0, l = rule.ConditionValues.length; i < l; i++) {
                            var value = '"' + rule.ConditionValues[i] + '"';
                            str = str + (i > 0 ? cond : '') + ' (' + dataDict + '["' + rule.ConditionVariable + '"]' + ' ' + op + ' ' + value + ') ';
                        }
                        if (rule.ConditionValues.length > 1) str = str + ')';
                        break;
                    }
                case 'ConditionGroup':
                    {
                        str = rule.Conditions.length > 1 ? '(' : '';
                        var op = this.CondConjunctions[rule.ConditionConjunction];
                        for (var i = 0, l = rule.Conditions.length; i < l; i++) {
                            var value = this.getrulestring(rule.Conditions[i], dataDict);
                            str = str + (i > 0 ? op : '') + ' (' + value + ') ';
                        }
                        if (rule.Conditions.length > 1) str = str + ')';
                        break;
                    }
                default: { } // should not occur
            }
            return str;
        }
    },

    AddUniqueIDs: function (rule, idList) {
        switch (rule.$type) {
            case 'ConditionExpression':
                {
                    if ($.inArray(rule.ConditionVariable, idList) == -1) idList.push(rule.ConditionVariable);
                    break;
                }
            case 'ConditionGroup':
                {
                    for (var i = 0, l = rule.Conditions.length; i < l; i++) {
                        this.AddUniqueIDs(rule.Conditions[i], idList);
                    }
                    break;
                }
        }
        //ostd   add block condition ids
    }
}

