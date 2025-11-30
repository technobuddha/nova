namespace Widget.ListOfDefinitionsTreeNodeContainerDiffEntity
{
/**
	The server side defines an entity called ListOfDefinitionsTreeNodeContainer exclusively for Version Differences.
	This gives it a visual home, although it really doesn't display anything, deferring all visuals to its children.
*/

	declare type ModelDiffResult = VersionDifferences.EntityDifferenceResult;

	export interface Widget extends Widget.DiffEntity.Widget
	{

	}

	$.widget
	(	'eliza.listOfDefinitionsTreeNodeContainerDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ListOfDefinitionsTreeNodeContainerDiffEntity.Widget>
			{
				return new Views.DiffResults.ListOfDefinitionsTreeNodeContainer.View();
			},

			//#region setValue
			setValue: function(diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				widget._super(diffResult);
				widget.appendChildren(diffResult);
			},
			//#endregion

		}
	);


}


interface JQueryElizaNamespace
{
	listOfDefinitionsTreeNodeContainerDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	listOfDefinitionsTreeNodeContainerDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.listOfDefinitionsTreeNodeContainerDiffEntity, Declarations.ThemeName.Definitions, 'ListOfDefinitionsTreeNodeContainer');
