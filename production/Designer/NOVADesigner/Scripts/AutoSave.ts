namespace AutoSave
{
	const	_version	= 0;
	const	_interval	= 30000;
	let		_timer		= null;

	interface ApplicationAutoSave
	{
		version:			number;
		applications:		NumberDictionary<Applications.SnapShot>;
	}

	//#region initialize
	export function initialize(callback: () => void)
	{
		let autoSave:	ApplicationAutoSave;

		try
		{
			autoSave	= JSON.parse(Stash.local.getItem('autoSave'));
		}
		catch(e)
		{
			autoSave	= null;
		}

		if(autoSave && autoSave.version === _version && !_.isEmpty(autoSave.applications))
		{
			let table;
			let count	= _.keys(autoSave.applications).length;
			let ul		= $('<ul>')
			.append($('<li>').text(`${count} ${'application'.quantity(count)} can be automatically recovered:`))
			.append
			(	table = $('<table>')
				.append
				(	$('<tr>')
					.append
					(	$('<th class="ui-widget-header">')
						.append
						(	$('<input type="checkbox" name="master">')
							.prop('checked', true)
							.on
							(	'change',
								function()
								{
									table.find('input').prop('checked', $(this).prop('checked'));
								}
							)
						),
						$('<th class="ui-widget-header">').text('Application Name')
					),
					_.map
					(	autoSave.applications,
						(auto, id) =>
						$('<tr>')
						.append
						(	$('<td>')
							.append
							(	$('<input type="checkbox" name="recover">')
								.prop('checked', true)
								.val(id)
								.on
								(	'change',
									function()
									{
										let	on	= 0;
										let off	= 0;

										table.find('[name=recover]').each
										(	function()
											{
												if($(this).prop('checked')) on++; else off++;
											}
										);

										if(on && off)
											table.find('[name=master]').prop('indeterminate', true);
										else
										if(on)
											table.find('[name=master]').prop('indeterminate', false).prop('checked', true);
										else
											table.find('[name=master]').prop('indeterminate', false).prop('checked', false);
									}
								)
							),
							$('<td>').text(auto.application.Name)
						)
					)
				)
			);

			Dialogs.confirm
			(
				{
					className:	'autoSave-dialog',
					width:		400,
					title:		'Automatic Recovery',
					message:	ul
				}
			)
			.done
			(	function(form)
				{
					form.find('[name=recover]').each
					(	function()
						{
							if(!$(this).prop('checked'))
								delete autoSave.applications[$(this).val()];
						}
					);

					_.each
					(	autoSave.applications,
						function(save)
						{
							let page = Applications.createEmptyApplicationPage(save.application.ApplicationId, null, {dirty: save.isDirty});
							page.applicationPage('autoSave', new Applications.SnapShot(save));
						}
					);

					AutoSave.save();
				}
			)
			.fail
			(	function()
				{
					AutoSave.save();
				}
			);
		}

		if(callback) callback();
	}
	//#endregion
	//#region saveAs
	export function save()
	{
		let autoSave = { version: _version, applications: {} } as ApplicationAutoSave;

		$('.applicationPage')
		.each
		(	function()
			{
				if($(this).page('isDirty'))
				{
					let data:	Applications.SnapShot	= $(this).page('autoSave');

					if(data)
						autoSave.applications[$(this).attr('applicationID')]	= data.serialize();
				}
				else
				{
					delete autoSave.applications[$(this).attr('applicationID')];
				}
			}
		);

		Stash.local.setItem('autoSave', JSON.stringify(autoSave));

		if(_timer)
		{
			Delay.cancel(_timer);
			_timer	= null;
		}
		_timer		= Delay( function() { AutoSave.save(); }, _interval );
	}
	//#endregion
}