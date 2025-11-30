namespace Widget.VoiceTalentsPane
{
	export interface Options	extends Widget.Pane.Options
	{
	}

	export interface Widget		extends Widget.Pane.Widget
	{
		options:						Options;
	}

	$.widget
	(	'eliza.voiceTalentsPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Voice Talents',
				unresolvedWarnings:	true,
			},
			//#endregion
			//#region _create
			_create:				function()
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
							columnWidth:	350,
							rows:
							[
								{
									columns:
									[
										UI.Field.collection
										(	VoiceTalents.data,
											{
												name:			'voiceTalent',
												columnHeading:	[ 'Name', 'Gender', 'Language' ],
												columnWidth:	[ 100, 100, 100 ],
												newRow:			{ Name: '', Gender: '', Language: '' },
												populate:			function(index, value)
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
															UI.Field.select
															(	value.Gender,
																{
																	name:			'gender',
																	label:			'Gender',
																	title:			'Gender',
																	required:		true,
																	values:			Genders.select
																}
															),
															UI.Field.select
															(	value.Language,
																{
																	name:			'language',
																	label:			'Language',
																	title:			'Language',
																	required:		true,
																	values:			Languages.select
																}
															)
														]
													};
												},
												fetch:		function(rows)
												{
													let result	= new Array<VoiceTalents.VoiceTalent>();

													rows.each
													(	function()
														{
															result.push
															(	new VoiceTalents.VoiceTalent
																(
																	{
																		Name:		$(this).find('[name=name]').val(),
																		Gender:		$(this).find('[name=gender]').val(),
																		Language:	$(this).find('[name=language]').val(),
																	}
																)
															);
														}
													);

													return result;
												},
												onAdd:		function() { widget._setOption('dirty', true); },
												onDel:		function() { widget._setOption('dirty', true); }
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
							className:	'save',
							icon:		'eliza-icon-upload',
							label:		'Save',
							onClick:	() => { widget.save();											},
							enabled:	() => { return element.find('[errorID]').length === 0;			}
						}
					),
				];
			},
			//#endregion
			//#region override _save
			/*
			 *	@description		Save the voice talents to the server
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
							VoiceTalents.Service.save(element.find('[name=voiceTalent]').val())
							.done
							(	function()
								{
									VoiceTalents.initialize();
									element.pane('option', 'dirty', false);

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
			//#region override friendlyName
			friendlyName:	function()
			{
				return 'Voice Talents';
			},
			//#endregion
		}
	);
}

interface JQuery
{
	voiceTalentsPane(...args: any[]):		any;
}


interface JQueryElizaNamespace
{
	voiceTalentsPane:
	{
		():																JQuery;
		(options: Widget.VoiceTalentsPane.Options):						JQuery;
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
