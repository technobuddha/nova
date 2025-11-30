namespace Widget.LanguagesPane
{
	export interface Options	extends Widget.Pane.Options
	{
	}

	export interface Widget		extends Widget.Pane.Widget
	{
		options:						Options;
	}

	$.widget
	(	'eliza.languagesPane',
		$.eliza.pane,
		{
			//#region options
			options:
			<Options>
			{
				title:				'Languages',
				unresolvedWarnings:	true,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				element
				.addClass('languagesPane')
				//#region form
				.append
				(	UI.Form.create
					(
						{
							labelWidth:		0,
							columnWidth:	250,
							rows:
							[
								{
									columns:
									[
										UI.Field.collection
										(	Languages.data,
											{
												name:			'language',
												columnHeading:	[ 'Code', 'Language' ],
												columnWidth:	[ 100, 100 ],
												newRow:			{ Code: '', Name: '' },
												populate:		function(index, value)
												{
											return	{
														columns:
														[
															UI.Field.text
															(	value.Code,
																{
																	name:			'code',
																	label:			'Code',
																	title:			'Two Letter Language Code',
																	required:		true,
																	noDuplicates:	true,
																	pattern:		'[A-Za-z]{2}',
																}
															),
															UI.Field.text
															(	value.Name,
																{
																	name:			'name',
																	label:			'Name',
																	title:			'Language Name',
																	required:		true,
																	noDuplicates:	true,
																}
															)
														]
													};
												},
												fetch:			function(rows)
												{
													let result = new Array<Languages.Language>();

													rows.each
													(	function()
														{
															result.push
															(	new Languages.Language
																(
																	{
																		Code:	$(this).find('[name=code]').val(),
																		Name:	$(this).find('[name=name]').val(),
																	}
																)
															);
														}
													);

													return result;
												},
												onAdd:			function() { widget._setOption('dirty', true); },
												onDel:			function() { widget._setOption('dirty', true); }
											}
										)
									]
								}
							]
						}
					)
				);
				//#endregion
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function(): Array<Tools.Item>
			{
				let widget	= this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							className:	'save',
							icon:		'eliza-icon-upload',
							label:		'Save',
							onClick:	() => { widget.save();										},
							enabled:	() => { return element.find('[errorID]').length === 0;		}
						}
					)
				];
			},
			//#endregion
			//#region override(pane) _save
			/*
			 *	@description			Implement the saveAs to server functionality
			 */
			_save:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							Languages.Service.save(element.find('[name=language]').val())
							.done
							(	function()
								{
									widget._setOption('dirty', false);
									defer.resolve();
								}
							)
							;
						}
					)
					.fail(defer.reject)
					;
				}).promise();
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Languages';
			},
			//#endregion
		}
	);
}

interface JQuery
{
	languagesPane:
	{
		():																JQuery;
		(options: Widget.LanguagesPane.Options):						JQuery;
		(method: 'close'):												JQueryPromise<void>;
		(method: 'canSave'):											boolean;
		(method: 'save'):												JQueryPromise<void>;
		(method: 'open'):												JQuery;
		(method: 'activate'):											JQuery;
		(method: 'deactivate'):											JQuery;
		(method: 'refresh'):											JQuery;
		(method: 'showElement'):										JQuery;
		(method: 'friendlyName',	format?: string):					string;
		(method: 'title'):												JQuery;
		(method: 'toolbar'):											JQuery;
		(method: 'origin'):												Widget.Page.Widget;
		(method: 'origin',			page: Widget.Page.Widget):			JQuery;

		(...args: any[]):												any;
	}
}

interface JQueryElizaNamespace
{
	languagesPane: JQueryUI.Widget;
}

