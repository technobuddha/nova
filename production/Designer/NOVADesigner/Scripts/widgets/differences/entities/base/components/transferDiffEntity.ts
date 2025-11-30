namespace Widget.TransferDiffEntity
{
/**
	Handles the Transfer Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.transferDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.TransferDiffEntity.Widget>
			{
				return new Views.DiffResults.Transfer.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	transferDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	transferDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.transferDiffEntity, Declarations.ThemeName.ScriptDocument, 'Transfer');
