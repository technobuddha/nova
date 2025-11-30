namespace Widget.PropertiesEditorPane
{
	/**
		Provides the Undo layer around a PropertiesEditor.
	*/
	export interface Options		extends Widget.Pane.Options
	{
		/**
		Options carried into the PropertiesEditor widget.
		*/
		propertiesEditorOptions: PropertiesEditor.Options;

	}

	export interface Widget			extends Widget.Pane.Widget
	{
		options:							Options;
		/**
			Called to attach a properties Editor widget to the element.
			Generally this is replaced to create TagEditor or TagAttributesEditor or StylesEditor.
		*/
		attachEditor(): void;

		/**
			Required function called by the _save function once validation has approved the data.
		*/
		saveHandler(dataFromEditor: StringDictionary<any>): void;
	}


	$.widget
	(	'eliza.propertiesEditorPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Properties Editor',
				propertiesEditorOptions: null,
				unresolvedWarnings: true,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget = <Widget>this;
				let element = widget.element;
				let options = widget.options;
				widget._super();

				if (!options.propertiesEditorOptions)
					throw new Error();

				element
				.addClass('propertiesEditorPane');
				widget.attachEditor();

			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function(): Array<Tools.Item>
			{
				let widget	= <Widget>this;
				let element	= widget.element;


		return	[
					new Tools.Button
					(
						{
							className:	'save',
							icon:		'eliza-icon-upload',
							label:		'Save',
							onClick:	() => { widget.save();										},
							enabled:	() => { return element.find('[errorID][errorSeverity=error]').length === 0;		},
						}
					)
				];
			},
			//#endregion
			//#region override(pane) _save
			/*
			 *	@description			Save the pane to the server
			 */
			_save:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							widget.saveHandler(element.propertiesEditor('getValue'));
							defer.resolve();
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			_beforeSave:				function()
			{
				let widget = <Widget>this;
				let options = widget.options;
				return widget._super()
					.fail(function(action)
						{
							if (action === 'cancel')
								Delay(() =>  widget.element.find('[errorID]:first').focus(), 100);
						});
			},
			//#endregion
			//#region _discardChanges
			_discardChanges:			function()
			{
				let widget	= <Widget>this;
				widget._setOption('dirty', false);
				return widget.close();
			},
			//#endregion

			//#region attachEditor
			/**
				Called to attach a properties Editor widget to the element.
				Generally this is replaced to create TagEditor or TagAttributesEditor or StylesEditor.
			*/
			attachEditor: function(): void
			{
				let widget = <Widget>this;
				let element = widget.element;
				let options = widget.options;
				element.propertiesEditor(options.propertiesEditorOptions);
			},
			//#endregion

			//#region saveHandler
			/**
				Required function called by the _save function once validation has approved the data.
			*/
			saveHandler: $.noop,
			//#endregion

			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Properties Editor';
			},
			//#endregion
			actionUndo:					function()
			{
				let widget = <Widget>this;
				widget._super();
				widget.element.find('.propertiesEditor').first().trigger('update');
			},
			actionRedo:					function()
			{
				let widget = <Widget>this;
				widget._super();
				widget.element.find('.propertiesEditor').first().trigger('update');
			}
		}
	);
}

namespace Widget.TagEditorPane
{
	/**
		Provides the Undo layer around a TagEditor.
	*/
	export interface Options extends Widget.PropertiesEditorPane.Options
	{
		propertiesEditorOptions: TagEditor.Options;
		onSave: (tagContent: StringDictionary<any>, context: CKEditorUtilities.CKEditorElementContext) => void;
	}

	export interface Widget	extends Widget.PropertiesEditorPane.Widget
	{
		options: Options;
	}


	$.widget
	(	'eliza.tagEditorPane',
		$.eliza.propertiesEditorPane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Tag Editor',
				propertiesEditorOptions: null,
				onSave: null,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget = <Widget>this;
				let element = widget.element;
				let options = widget.options;
				element.addClass('tagEditorPane');

				widget._super();
			},
			//#endregion

			//#region attachEditor
			/**
				Called to attach a tag Editor widget to the element.
				Generally this is replaced to create TagEditor or TagAttributesEditor or StylesEditor.
			*/
			attachEditor: function(): void
			{
				let widget = <Widget>this;
				let element = widget.element;
				let options = widget.options;
				element.tagEditor(options.propertiesEditorOptions);
			},
			//#endregion

			//#region saveHandler
			/**
				Required function called by the _save function once validation has approved the data.
			*/
			saveHandler: function(dataFromEditor: StringDictionary<any>): void
			{
				let widget = <Widget>this;
				let element = widget.element;
				let options = widget.options;
				let peOptions = options.propertiesEditorOptions;
				var cket = CKEditorUtilities.GetCKEditorTag(peOptions.originalTagName);
				if (options.onSave)
					options.onSave.call(cket, dataFromEditor, peOptions.CKEditorElementContext);
			},
			//#endregion

			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Tag Editor';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	propertiesEditorPane(options?: Widget.PropertiesEditorPane.Options, element?: JQuery): Widget.PropertiesEditorPane.Widget;
}

interface JQuery
{
	propertiesEditorPane(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	tagEditorPane(options?: Widget.TagEditorPane.Options, element?: JQuery): Widget.TagEditorPane.Widget;
}

interface JQuery
{
	tagEditorPane(...args: any[]):		any;
}


