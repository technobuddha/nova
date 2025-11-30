namespace Widget.ReleaseStatesPane
{
	//#region export interface Options
	export interface Options	extends Widget.Pane.Options
	{
	}
	//#endregion
	//#region export interface Widget
	export interface Widget		extends Widget.Pane.Widget
	{
		options:										Options;

		deletedRows:									ReleaseStates.ReleaseState[];

		_fetchReleaseState(row: JQuery):				ReleaseStates.ReleaseState;
	}
	//#endregion
	//#region widget
	$.widget
	(	'eliza.releaseStatesPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Release States',
			},
			//#endregion
			//#region _create
			_create:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.deletedRows	= [];

				element
				.addClass('releaseStatesPane')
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
										(	ReleaseStates.data,
											{
												name:			'releaseState',
												columnHeading:	[ 'Name' ],
												columnWidth:	[ 200 ],
												newRow:			{ Name: '', Id: 0 },
												populate:		function(index, value)
												{
											return	{
														columns:
														[
															UI.Field.text
															(	value.Name,
																{
																	name:			'name',
																	label:			'Name',
																	title:			'Name',
																	required:		true,
																	noDuplicates:	true,
																}
															),
															UI.Field.hiddenfield
															(
																{
																	name:			'id',
																	value:			value.Id
																}
															),

														]
													};
												},
												fetch:			function(rows)
												{
													let result	= new Array<ReleaseStates.ReleaseState>();

													rows.each
													(	function()
														{
															result.push
															(	new ReleaseStates.ReleaseState
																(
																	{
																		Id:		$(this).find('[name=id]').val(),
																		Name:	$(this).find('[name=name]').val(),
																	}
																)
															);
														}
													);

													return result;
												},
												onAdd:			function() { widget._setOption('dirty', true); },
												onDel:			function(row)
												{
													let rs	= widget._fetchReleaseState(row);
													if(rs.Id > 0)
													{
														rs.Deleted = true;
														widget.deletedRows.push(rs);
													}
												}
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
				let options	= widget.options;

		return	[
					new Tools.Button
					(
						{
							icon:		'eliza-icon-upload',
							label:		'Save',
							onClick:	() => { widget.save();										},
							enabled:	() => { return element.find('[errorID]').length === 0;		}
						}
					),
				];
			},
			//#endregion
			//#region override(pane) _save
			/*
			 *	@description		Save the release States to the server
			 */
			_save:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							ReleaseStates.Service.save(widget.deletedRows.concat(element.find('[name=releaseState]').val()))
							.done
							(	function()
								{
									widget.deletedRows = [];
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
			//#region _fetchReleaseState
			// Creates a ReleaseState object from the content of a row.
			_fetchReleaseState:	function(row)
			{
				let releaseState	= new ReleaseStates.ReleaseState();
				releaseState.Id		= $(row).find('[name=id]').val();
				releaseState.Name	= $(row).find('[name=name]').val();

				return releaseState;
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:	function()
			{
				return 'Release States';
			},
			//#endregion
		}
	);
	//#endregion
}

//#region interface JQuery
interface JQuery
{
	releaseStatesPane:
	{
		():																JQuery;
		(options: Widget.ReleaseStatesPane.Options):					JQuery;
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
//#endregion
//#region interface JQueryElizeNamespace
interface JQueryElizaNamespace
{
	releaseStatesPane: JQueryUI.Widget;
}
//#endregion
