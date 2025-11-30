namespace Widget.ModulePage
{
	export interface Options	extends Widget.Page.Options
	{
	}

	export interface Widget		extends Widget.Page.Widget
	{
		options:								Options;

	}

	$.widget
	(	'eliza.modulesPage',
		$.eliza.page,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:			'Module Search',
				icon:			'module'
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				widget.pageState.editable(true);

				element
				.addClass('modules')
				//#region page:closed
				.on
				(	'page:closed',					//TODO NOVA-1334 should be when fires not respond to event
					function()
					{
						SheetManager.execute
						(
							{
								invisible:	[ '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ],
								restore:	'.explorerSheet'
							}
						);
					}
				);
				//#endregion

				//#region menu bar
				element.children('.menu').append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-upload' }, label: 'Search' } )
					.on
					(	'click',
						function()
						{
							if(widget.beingEdited['search'])
								widget.beingEdited['search'].pane('activate');
							else
								widget.openPane($('<article>').modulesSearchPane(), 'search');
						}
					)
				);
				//#endregion

				//#region load data for the search & auto-open the search panel
				let	definitions	= {};

				$.when
				(	$.Deferred
					(	function(defer)
						{
							Modules.Service.uniqueTags()
							.done
							(	function(tags)
								{
									$.each
									(	tags,
										function(tag, values)
										{
											let name						= 'Tag ' + tag;
											let definition					= new Definitions.Variable();
											definition.Name					= name;
											definition.ValueOptions			= values;
											definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
											definitions[name.toLowerCase()] = definition;
										}
									);
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					),
					$.Deferred
					(	function(defer)
						{
							Modules.Service.uniqueNames()
							.done
							(	function(modules)
								{
									let name						= 'Module Name';
									let definition					= new Definitions.Variable();
									definition.Name					= name;
									definition.ValueOptions			= modules;
									definitions[name.toLowerCase()]	= definition;
									definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					),
					$.Deferred
					(	function(defer)
						{
							Customers.Service.uniqueNames()
							.done
							(	function(customers)
								{
									let name						= 'Customer Name';
									let definition					= new Definitions.Variable();
									definition.Name					= name;
									definition.ValueOptions			= customers;
									definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
									definitions[name.toLowerCase()]	= definition;
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					),
					$.Deferred
					(	function(defer)
						{
							Applications.Service.uniqueNames()
							.done
							(	function(applications)
								{
									let name						= 'Application Name';
									let definition					= new Definitions.Variable();
									definition.Name					= name;
									definition.ValueOptions			= applications;
									definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
									definitions[name.toLowerCase()]	= definition;
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					),
					$.Deferred
					(	function(defer)
						{
							Programs.Service.uniqueNames()
							.done
							(	function(programs)
								{
									let name						= 'Program Name';
									let definition					= new Definitions.Variable();
									definition.Name					= name;
									definition.ValueOptions			= programs;
									definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
									definitions[name.toLowerCase()]	= definition;
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					),
					$.Deferred
					(	function(defer)
						{
							let name						= 'Channel';
							let definition					= new Definitions.Variable();
							definition.Name					= name;
							definition.ValueOptions			= [ 'Speech', 'SMS', 'Email' ];
							definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
							definitions[name.toLowerCase()]	= definition;
							defer.resolve();
						}
					),
					$.Deferred
					(	function(defer)
						{
							let name						= 'Voice Talent';
							let definition					= new Definitions.Variable();
							definition.Name					= name;
							definition.ValueOptions			= _.map(VoiceTalents.data, function(v: any) { return v.Name; });
							definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
							definitions[name.toLowerCase()]	= definition;
							defer.resolve();
						}
					),
					$.Deferred
					(	function(defer)
						{
							let name						= 'Phrase';
							let definition					= new Definitions.Parameter();
							definition.Name					= name;
							definition.SpokenAs				= 'Text';				// so the validator won't think this has errors.
							definition.Size					= 1;
							definition.operators			= { IS: 'CONTAINS' };
							definitions[name.toLowerCase()]	= definition;
							defer.resolve();
						}
					),
					$.Deferred
					(	function(defer)
						{
							let name						= 'Phrase (Bound)';
							let definition					= new Definitions.Parameter();
							definition.Name					= name;
							definition.SpokenAs				= 'Text';				// so the validator won't think this has errors.
							definition.Size					= 1;
							definition.operators			= { IS: 'CONTAINS' };
							definitions[name.toLowerCase()]	= definition;
							defer.resolve();
						}
					),
					$.Deferred
					(	function(defer)
						{
							Directories.Service.paths()
							.done
							(	function(directories)
								{
									let name						= 'Directory';
									let definition					= new Definitions.Variable();
									definition.Name					= name;
									definition.ValueOptions			= directories;
									definition.operators			= { IS: 'IS', ISNOT: 'IS NOT' };
									definitions[name.toLowerCase()]	= definition;
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					)
				)
				.done
				(	function()
					{
						widget.openPane($('<article>').modulesSearchPane( { pageState: widget.pageState.proxy, definitions: definitions } ), 'search');
					}
				);
				//#endregion
			},
			//#endregion
			//#region override friendlyName
			friendlyName:	function()
			{
				return 'Modules Search';
			},
			//#endregion
			//#region override activate
			activate:				function()
			{
				let widget	= <Widget>this;

				widget._super();
				SheetManager.execute
				(
					{
						invisible:	[ '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ],
						restore:	'.explorerSheet'
					}
				);
			},
			//#endregion
			//#region override deactivate
			deactivate:				function()
			{
				let widget	= <Widget>this;

				widget._super();
				SheetManager.execute
				(
					{
						invisible:	[ '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ],
						restore:	'.explorerSheet'
					}
				);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	modulesPage: JQueryUI.Widget;
}

interface JQuery
{
	modulesPage(...args: any[]):		any;
}