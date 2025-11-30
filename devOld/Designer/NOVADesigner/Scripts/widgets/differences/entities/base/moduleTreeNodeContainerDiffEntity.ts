namespace Widget.ModuleTreeNodeContainerDiffEntity
{
/**
	The ModuleTreeNodeContainer entity is designed explicitly for use by VersionDifferences.
	It is the root to a language specific list of module components, and handles all types of modules
	including the End of Campaign and Answering machine.

	The Key field contains some useful info:
	[ModuleType]:[ModuleID]:[Container name]:[Language code if supported]

	Examples:
	"FlowModule:91282:Content View"
	"OutboundModule:91283:Content View:en"
	"OutboundModule:91283:Answering Machine:en"
	"InboundModule:91284:Content View:en"
	"InboundModule:91284:End of campaign:en"
	"SpeechModule:1197201:Content View:en"

	The FriendlyName field contains the ModuleName.

	It is associated with data in the EntityDifferenceResult class.

	The ModuleTreeNodeContainer entity is the only child of the Module's actual EntityDifferenceResult:
        "EntityDifferenceResult": {
            "$type": "Entity.SpeechModule",
            "HasChildrenWithPropertyChanges": true,
            "EntityName": "SpeechModule",
            "Key": "494321"
            "PropertyDifferenceResults": [],
            "ChildrenDifferenceResults": [
               {
                  "$type": "TreeNode.NoChange",
                  "HasChildrenWithPropertyChanges": true
                  "EntityDifferenceResult": {
                     "$type": "ModuleTreeNodeContainer",
                     "HasChildrenWithPropertyChanges": true,
                     "EntityName": "ModuleTreeNodeContainer",
                     "Key": "SpeechModule:494321:Content View:en",
					 "FriendlyName": "Continue Question",
                     "PropertyDifferenceResults": [],
                     "ChildrenDifferenceResults": [],
                  },
               }
            ],
         },
*/

	declare type ModelDiffResult = VersionDifferences.EntityDifferenceResult;

	export interface Widget extends Widget.DiffEntity.Widget
	{

	}

	$.widget
	(	'eliza.moduleTreeNodeContainerDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ModuleTreeNodeContainerDiffEntity.Widget>
			{
				return new Views.DiffResults.ModuleTreeNodeContainer.View();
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
	moduleTreeNodeContainerDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	moduleTreeNodeContainerDiffEntity(...args: any[]):		any;
}

//Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
//	$.eliza.moduleTreeNodeContainerDiffEntity, Declarations.ThemeName.ScriptDocument, 'ModuleTreeNodeContainer');
UI.WidgetFactory.defineWithModel($.eliza.moduleTreeNodeContainerDiffEntity, Declarations.ThemeName.ScriptDocument,
	VersionDifferences.ModuleDifferenceResult);
