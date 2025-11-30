/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />


namespace Tests.Entities
{
    export namespace ConditionsTester
	{

		// mock Applications to host definitions used here
		let app1 = {
			Definitions: {

			}
		};

		function createEmptyApp(): Applications.Application
		{
			return <any>{
				Definitions: <StringDictionary<Definitions.Definition>>{}
			};
		}

		function createAlternation(app: Applications.Application,
			name: string, variableName: string, mappings: StringDictionary<string>): Definitions.Alternation
		{
			let definition = new Definitions.Alternation();
			definition.Name = name;
			definition.VariableName = variableName;
			definition.Mappings = mappings;
			app.Definitions[name.toLowerCase()] = definition;
			return definition;
		}
		function createUserVariable(app: Applications.Application,
			name: string, valueOptions: string[]): Definitions.Variable
		{
			let definition = new Definitions.Variable();
			definition.Name = name;
			definition.RetrieveFrom = "User";
			definition.ValueOptions = valueOptions;
			app.Definitions[name.toLowerCase()] = definition;
			return definition;
		}
		function createInternalVariable(app: Applications.Application,
			name: string, initialValue: string, valueOptions: string[]): Definitions.Variable
		{
			let definition = new Definitions.Variable();
			definition.Name = name;
			definition.RetrieveFrom = "Internal";
			definition.InternalValue = initialValue;
			definition.ValueOptions = valueOptions;
			app.Definitions[name.toLowerCase()] = definition;
			return definition;
		}
		function createUserParameter(app: Applications.Application,
			name: string): Definitions.Parameter
		{
			let definition = new Definitions.Parameter();
			definition.Name = name;
			definition.RetrieveFrom = "User";
			definition.SpokenAs = "Text";
			app.Definitions[name.toLowerCase()] = definition;
			return definition;
		}
		function createInternalParameter(app: Applications.Application,
			name: string): Definitions.Parameter
		{
			let definition = new Definitions.Parameter();
			definition.Name = name;
			definition.RetrieveFrom = "Internal";
			definition.SpokenAs = "Text";
			app.Definitions[name.toLowerCase()] = definition;
			return definition;
		}

		const defNameAlternation1 = "Alternation1";
		const defNameAlternation2 = "Alternation2";
		const defNameVariableForAlternation1 = "VariableForAlternation1";
		const defNameVariableForAlternation2 = "VariableForAlternation2";
		const defNameUserVariable1 = "UserVariable1";
		const defNameInternalVariable1 = "InternalVariable1";
		const defNameUserParameter1 = "UserParameter1";
		const defNameInternalParameter1 = "InternalParameter2";

		// defs with validation errors
		const defNameInvalidAlternation1 = 'InvalidAlternation1';

		function addCommonDefinitions(app: Applications.Application)
		{
			createAlternation(app, defNameAlternation1, defNameVariableForAlternation1, { 'T': 'TRUE' });
			createUserVariable(app, defNameVariableForAlternation1, ['T']);
			createAlternation(app, defNameAlternation2, defNameVariableForAlternation1, { 'T': 'TRUE', 'F': 'FALSE' });
			createUserVariable(app, defNameVariableForAlternation2, ['T', 'F']);
			createUserVariable(app, defNameUserVariable1, ['A', 'B']);
			createInternalVariable(app, defNameInternalVariable1, '', ['A', 'B']);
			createUserParameter(app, defNameUserParameter1);
			createInternalParameter(app, defNameInternalParameter1);

			createAlternation(app, defNameInvalidAlternation1, '', {});
		}

		export namespace ConditionExpression
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
				public ValidateConditionVariable_ExistingName()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}
				public ValidateConditionVariable_NameNotInDefinitions_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = "UNKNOWN";
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("valid");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('not defined') > -1);
				}

				public ValidateConditionVariable_NameNull_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = null;
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("valid");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('required') > -1);
				}

				public ValidateConditionVariable_NameEmpty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = '';
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("valid");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('required') > -1);
				}

				public ValidateConditionOperator_ISNOT()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "ISNOT";
					condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_GREATERTHAN()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "GREATERTHAN";
					condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_LESSTHAN()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "LESSTHAN";
					condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_GREATERTHANOREQUALTO()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "GREATERTHANOREQUALTO";
					condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_LESSTHANOREQUALTO()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "LESSTHANOREQUALTO";
					condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}

				public ValidateConditionOperator_NOTEMPTY()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "NOTEMPTY";
					//					condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_EMPTY()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "EMPTY";
					//	condition.ConditionValues.push("valid");
					this.isNull(condition.validate(app));
				}
				public ValidateValuesLimitForOperator_IS_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "IS";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}
				public ValidateValuesLimitForOperator_IS_MoreThan1()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					this.isNull(condition.validate(app));
				}

				public ValidateValuesLimitForOperator_ISNOT_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "ISNOT";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_ISNOT_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "ISNOT";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}

				public ValidateValuesLimitForOperator_GREATERTHAN_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "GREATERTHAN";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_GREATERTHAN_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "GREATERTHAN";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_LESSTHAN_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "LESSTHAN";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_LESSTHAN_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "LESSTHAN";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_GREATERTHANOREQUALTO_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "GREATERTHANOREQUALTO";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_GREATERTHANOREQUALTO_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "GREATERTHANOREQUALTO";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_LESSTHANOREQUALTO_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "LESSTHANOREQUALTO";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_LESSTHANOREQUALTO_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "LESSTHANOREQUALTO";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_EMPTY_HasValue()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "EMPTY";
					condition.ConditionValues.push("valid1");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_NOTEMPTY_HasValue()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "NOTEMPTY";
					condition.ConditionValues.push("valid1");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}

				public ValidateValues_HaveValues()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					this.isNull(condition.validate(app));
				}
				public ValidateValues_HasEmptyValue_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('empty') > -1);
				}
				public ValidateValues_HasNullValue_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push(null);
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('empty') > -1);
				}

				public ValidateOperator_DATEON_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid1");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateOperator_DATEINTERVALIS_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("valid1");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateOperator_Null_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = null;
					condition.ConditionValues.push("valid1");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateOperator_Empty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = <any>"";
					condition.ConditionValues.push("valid1");
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}

			}
		}

		export namespace ConditionGroup
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
				public ValidateConjunction_AND()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionGroup();
					condition.ConditionConjunction = "AND";
					this.isNull(condition.validate(app));
				}

				public ValidateConjunction_OR()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionGroup();
					condition.ConditionConjunction = "OR";
					this.isNull(condition.validate(app));
				}
				public ValidateConjunction_UNKNOWN_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionGroup();
					condition.ConditionConjunction = <any>"UNKNOWN";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Conjunction') > -1);
				}

				public ValidateConjunction_EMPTY_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionGroup();
					condition.ConditionConjunction = <any>"";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Conjunction') > -1);
				}
				public ValidateConjunction_NULL_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionGroup();
					condition.ConditionConjunction = null;
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Conjunction') > -1);
				}

				public ValidateChildrenThatAreValid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionGroup();
					condition.ConditionConjunction = "AND";
					let child = new Conditions.ConditionExpression();
					child.ConditionVariable = defNameAlternation1;
					child.ConditionOperator = "IS";
					child.ConditionValues.push("valid");
					condition.Conditions.push(child);
					this.isNull(condition.validate(app));
				}

				public ValidateChildrenThatAreInvalid_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionGroup();
					condition.ConditionConjunction = "AND";
					let child = new Conditions.ConditionExpression();
					child.ConditionVariable = "";
					child.ConditionOperator = "IS";
					child.ConditionValues.push("valid");
					condition.Conditions.push(child);
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('is required') > -1);
				}

			}
		}

		export namespace ConditionDateExpression
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
				public ValidateConditionVariable_ExistingName()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT";
					condition.DateElements = "DATE"; condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateConditionVariable_NameNotInDefinitions_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = "UNKNOWN";
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT";
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('not defined') > -1);
				}

				public ValidateConditionVariable_NameNull_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = null;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('required') > -1);
				}

				public ValidateConditionVariable_NameEmpty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = '';
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('required') > -1);
				}

				public ValidateConditionOperator_DATENOTON()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATENOTON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_DATEAFTER()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEAFTER";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_DATEBEFORE()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEBEFORE";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_DATEONORAFTER()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEONORAFTER";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_DATEONORBEFORE()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEONORBEFORE";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}

				public ValidateValuesLimitForOperator_DATEON_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}
				public ValidateValuesLimitForOperator_DATEON_MoreThan1()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}

				public ValidateValuesLimitForOperator_DATENOTON_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATENOTON";
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_DATENOTON_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATENOTON";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}

				public ValidateValuesLimitForOperator_DATEAFTER_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEAFTER";
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_DATEAFTER_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEAFTER";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_DATEBEFORE_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEBEFORE";
					condition.ValueSource = "TEXT";
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_DATEBEFORE_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEBEFORE";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_DATEONORAFTER_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEONORAFTER";
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_DATEONORAFTER_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEONORAFTER";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}
				public ValidateValuesLimitForOperator_DATEONORBEFORE_0_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEONORBEFORE";
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('at least one') > -1);
				}

				public ValidateValuesLimitForOperator_DATEONORBEFORE_MoreThan1_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEONORBEFORE";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('limit') > -1);
				}

				public ValidateValues_HaveValues()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid1");
					condition.ConditionValues.push("valid2");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateValues_HasEmptyValue_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('empty') > -1);
				}
				public ValidateValues_HasNullValue_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(null);
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('empty') > -1);
				}

				public ValidateOperator_IS_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "IS";
					condition.ConditionValues.push("valid1");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateOperator_DATEINTERVALIS_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("valid1");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateOperator_Null_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = null;
					condition.ConditionValues.push("valid1");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateOperator_Empty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = <any>"";
					condition.ConditionValues.push("valid1");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}

				public ValidateDateElement_DATE()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateDateElement_MONTHDAY()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "MONTHDAY";
					this.isNull(condition.validate(app));
				}
				public ValidateDateElement_MONTHYEAR()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "MONTHYEAR";
					this.isNull(condition.validate(app));
				}
				public ValidateDateElement_MONTH()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "MONTH";
					this.isNull(condition.validate(app));
				}
				public ValidateDateElement_DAYOFWEEK()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DAYOFWEEK";
					this.isNull(condition.validate(app));
				}
				public ValidateDateElement_DAYINMONTH()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "DAYINMONTH";
					this.isNull(condition.validate(app));
				}
				public ValidateDateElement_UNKNOWN_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = "UNKNOWN";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Date Elements') > -1);
				}
				public ValidateDateElement_NULL_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = null;
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Date Elements') > -1);
				}
				public ValidateDateElement_Empty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push("valid");
					condition.ValueSource = "TEXT"; 
					condition.DateElements = <any>"";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Date Elements') > -1);
				}


				public ValidateValueSource_DEFINITION_KnownName()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(defNameAlternation1);
					condition.ValueSource = "DEFINITION"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}

				public ValidateValueSource_UNKNOWN_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(defNameAlternation1);
					condition.ValueSource = <any>"UNKNOWN"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Value Source') > -1);
				}
				public ValidateValueSource_NULL_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(defNameAlternation1);
					condition.ValueSource = null; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Value Source') > -1);
				}
				public ValidateValueSource_Empty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(defNameAlternation2);
					condition.ValueSource = <any>""; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Value Source') > -1);
				}

				public ValidateValueAsDefinition_KnownNames()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(defNameAlternation2);
					condition.ConditionValues.push(defNameUserVariable1);
					condition.ValueSource = "DEFINITION"; 
					condition.DateElements = "DATE";
					this.isNull(condition.validate(app));
				}
				public ValidateValueAsDefinition_Empty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push('');
					condition.ValueSource = "DEFINITION"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('cannot be empty') > -1);
				}
				public ValidateValueAsDefinition_Null_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(null);
					condition.ValueSource = "DEFINITION"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('cannot be empty') > -1);
				}
				public ValidateValueAsDefinition_UnknownName_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push('UNKNOWN');
					condition.ValueSource = "DEFINITION"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('not defined') > -1);
				}
				public ValidateValueAsDefinition_DefinitionIsInvalid_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEON";
					condition.ConditionValues.push(defNameInvalidAlternation1);
					condition.ValueSource = "DEFINITION"; 
					condition.DateElements = "DATE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('does not exist') > -1);
				}

			}
		}
		export namespace ConditionDateIntervalExpression
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
				public ValidateConditionVariable_ExistingName()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					this.isNull(condition.validate(app));
				}
				public ValidateConditionVariable_NameNotInDefinitions_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = "UNKNOWN";
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('not defined') > -1);
				}

				public ValidateConditionVariable_NameNull_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = null;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('required') > -1);
				}

				public ValidateConditionVariable_NameEmpty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = '';
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('required') > -1);
				}

				public ValidateConditionOperator_DATEINTERVALISATLEAST()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALISATLEAST";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					this.isNull(condition.validate(app));
				}

				public ValidateConditionOperator_DATEINTERVALISWITHIN()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALISWITHIN";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					this.isNull(condition.validate(app));
				}
				public ValidateConditionOperator_UNKNOWN_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = <any>"IS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateConditionOperator_NULL_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = null;
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}
				public ValidateConditionOperator_Empty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = <any>"";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Invalid operator') > -1);
				}

				public ValidateDateElement_DATEWITHOUTYEAR()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATEWITHOUTYEAR";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					this.isNull(condition.validate(app));
				}
				public ValidateDateElement_UNKNOWN_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = <any>"UNKNOWN";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Date Elements') > -1);
				}

				public ValidateDateElement_Empty_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = <any>"";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Date Elements') > -1);
				}

				public ValidateDateElement_NULL_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = null;
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Date Elements') > -1);
				}

				public ValidateRelationOperator_AFTER()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "AFTER";
					this.isNull(condition.validate(app));
				}

				public ValidateRelationOperator_BEFOREORAFTER()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = "BEFOREORAFTER";
					this.isNull(condition.validate(app));
				}

				public ValidateRelationOperator_UNKNOWN_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = <any>"UNKNOWN";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Relation Operator') > -1);
				}

				public ValidateRelationOperator_EMPTY_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = <any>"";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Relation Operator') > -1);
				}

				public ValidateRelationOperator_NULL_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 1;
					condition.RelationOperator = null;
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Relation Operator') > -1);
				}

				public ValidateNumberOfDays_10()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 10;
					condition.RelationOperator = "BEFORE";
					this.isNull(condition.validate(app));
				}

				public ValidateNumberOfDays_NULL_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = null;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('Number of days must be assigned') > -1);
				}

				public ValidateNumberOfDays_Zero_Invalid()
				{
					let app = createEmptyApp();
					addCommonDefinitions(app);

					let condition = new Conditions.ConditionDateIntervalExpression();
					condition.ConditionVariable = defNameAlternation1;
					condition.ConditionOperator = "DATEINTERVALIS";
					condition.ConditionValues.push("12/01/2000");
					condition.DateElements = "DATE";
					condition.NumberOfDays = 0;
					condition.RelationOperator = "BEFORE";
					let message = condition.validate(app);
					this.isNotNull(message);
					this.isTrue(message.indexOf('1 or higher') > -1);
				}


			}
		}


	}
}