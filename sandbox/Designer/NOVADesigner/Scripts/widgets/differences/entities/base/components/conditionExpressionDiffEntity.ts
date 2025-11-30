namespace Widget.ConditionExpressionDiffEntity
{
/**
	Handles the ConditionExpression child entity of the ConditionBlock module.
	It is associated with data in the EntityDifferenceResult class.
*/

	export interface Options extends Widget.DiffEntity.Options
	{
/**
		When false, use "IF". When true, use "WHEN".
*/
		When?: boolean;
	}

	export interface Widget extends Widget.DiffEntity.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.conditionExpressionDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend({
					When: false
				}, widget.options);

				widget._super();
			},
			//#endregion
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ConditionExpressionDiffEntity.Widget>
			{
				return new Views.DiffResults.ConditionExpression.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	conditionExpressionDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	conditionExpressionDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.conditionExpressionDiffEntity, Declarations.ThemeName.ScriptDocument, 'ConditionExpression');
Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.conditionExpressionDiffEntity, Declarations.ThemeName.ScriptDocument, 'ConditionDateExpression');
Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.conditionExpressionDiffEntity, Declarations.ThemeName.ScriptDocument, 'ConditionDateIntervalExpression');
