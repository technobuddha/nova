//namespace Widget.NoteComponentDiffProperty
//{
///**
//	Handles all properties on the Note component,
//	setting up the options they pass into any child field.

//	Designed for the theme: "ContentView".

//	WidgetFactory only selects it if Theme=ContentView and the containing widget class
//	is $.eliza.noteDiffEntity.
//*/

//	export interface Widget extends Widget.DiffProperty.Widget
//	{
//	}

//	$.widget
//	(	'eliza.noteComponentDiffProperty',
//		$.eliza.diffProperty,
//		<Widget>
//		{

//			/**
//			Assign defaults for options being passed into the child widget.
//			This allows passing down options from parent to child.
//			*/
//			_prepareChildOptions: function(childOptions: Widget.BaseDiffResult.Options, 
//				data: VersionDifferences.PropertyDifferenceResult)
//			{
//				let widget = <Widget>this;
//				let options = widget.options;
//				widget._super(childOptions, data);
//				switch (data.Property)
//				{
//					case Views.DiffResults.NoteComponentPropertyInternalNote:
//						(<Widget.BooleanDiffField.Options>options).TrueClass = 'internal';
//						(<Widget.BooleanDiffField.Options>options).FalseClass = '';
//					case Views.DiffResults.NoteComponentPropertyToDo:
//						(<Widget.BooleanDiffField.Options>options).TrueClass = 'todo';
//						(<Widget.BooleanDiffField.Options>options).FalseClass = '';
//				}
//			},
//		}
//	);

//}

//interface JQueryElizaNamespace
//{
//	noteComponentDiffProperty: JQueryUI.Widget;
//}

//interface JQuery
//{
//	noteComponentDiffProperty(...args: any[]):		any;
//}


