namespace Tests.Mocks
{
	export class TestDiffEntityView
		extends Views.DiffResults.BaseComponentEntity.View<Widget.NoteDiffEntity.Widget>
	{
		public create(): void
		{
			this.ParentEntity.addClass('TestView');
		}

		protected createContent(parentEntity: JQuery)
		{
		}


		public setValue(propertyName: string, propertyValue: VersionDifferences.PropertyDifferenceResult)
		{
			
		}

		protected moduleComponentType(): string
		{
			return 'testType';
		}

	}

	export interface TestDiffEntityWidget extends JQueryUI.WidgetInstance
	{
	}

	$.widget
	(	'eliza.testDiffEntityWidget',
		$.eliza.diffEntity,
		{
			//#region _create
			_create: function()
			{
				let widget	= <TestDiffEntityWidget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('Test');
			},
			//#endregion
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.DiffEntity.Widget>
			{
				return new TestDiffEntityView();
			},

		}
	);

}

interface JQueryElizaNamespace
{
	testDiffEntityWidget: JQueryUI.Widget;
}

interface JQuery
{
	testDiffEntityWidget(...args: any[]): any;
}

	