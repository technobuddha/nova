namespace Widget.GendersPane
{
	export interface Options		extends Widget.Pane.Options
	{
	}

	export interface Widget			extends Widget.Pane.Widget
	{
		options:							Options;
	}


	$.widget
	(	'eliza.gendersPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Genders',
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
				.addClass('gendersPane')
				//#region form
				.append
				(	UI.Form.create
					(
						{
							labelWidth:		0,
							columnWidth:	150,
							rows:
							[
								{
									columns:
									[
										UI.Field.collection
										(	Genders.data,
											{
												name:			'gender',
												columnHeading:	[ 'Gender' ],
												columnWidth:	100,
												newRow:			{ Name: '' },
												populate:		function(index, value)
												{
											return	{
														columns:
														[
															UI.Field.text
															(	value.Name,
																{
																	name:			'name',
																	title:			'Gender',
																	required:		true,
																	noDuplicates:	true,
																}
															)
														]
													};
												},
												fetch:			function(rows)
												{
													let result	= new Array<Genders.Gender>();

													rows.each
													(	function()
														{
															result.push(new Genders.Gender( { Name: $(this).find('[name=name]').val() } ));
														}
													);

													return result;
												},
												onAdd:		function() { widget._setOption('dirty', true); },
												onDel:	function() { widget._setOption('dirty', true); }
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
							enabled:	() => { return element.find('[errorID]').length === 0;		},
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
							Genders.Service.save(element.find('[name=gender]').val())
							.done
							(	function()
								{
									widget._setOption('dirty', false);
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Genders';
			},
			//#endregion
		}
	);
}

interface JQuery
{
	gendersPane:
	{
		():																JQuery;
		(options: Widget.GendersPane.Options):							JQuery;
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
	gendersPane: JQueryUI.Widget;
}

