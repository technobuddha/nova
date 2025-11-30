namespace Dialogs
{
	export function renameDefinition
	(	definition:		Definitions.Definition,
		application:	Applications.Application,
		pageState:		PageStateProxy
	):	JQueryPromise<Definitions.Definition>
	{
		let key = definition.Name.toLowerCase();
		return $.Deferred<Definitions.Definition>(function(defer)
		{
			//#region Dialog
			Dialogs.form
			(
				{
					title:		'Rename Definition',
					//#region form
					form:
					{
						columnWidth:		400,
						rows:
						[
							//#region Name
							{
								label:			'Name',
								columns:
								[	UI.Field.text
									(
										definition.Name,
										{
											name:			'name',
											required:		true,
											placeholder:	'Name',
											//#region validation
											validator:		function(control)
											{
												let name	= control.val().toLowerCase();

												if(name !== key && (name in application.Definitions))
													return 'Definition already exists';
												else
													return null;
											}
											//#endregion
										}
									)
								]
							}
							//#endregion
						]
					},
					//#endregion
					contentBeforeButtons:	application instanceof Applications.EmailApplication
											? Dialogs.createCheckboxForButtonPane('Automatically rename all usages of this definition', 'autoRename', true)
											: null
				}
			)
			//#endregion
			//#region done
			.done
			(	function(form)
				{
					let newName		= form.find('[name=name]').val().trim();
					let oldName		= definition.Name;
					let autoRename	= form.closest('.ui-dialog').find('[name=autoRename]').prop('checked');
					let page		= pageState.page;

					if(oldName !== newName)
					{
						page.applicationPage('invalidateDefinition', definition, newName);

						definition.Name	= newName;
						page.applicationPage('option', 'dirty', true);
						page.applicationPage('removeDefinition', key);
						page.applicationPage('updateDefinition', definition);

						if(autoRename)
							page.applicationPage('renameDefinition', oldName, newName);
						else
						if(!(application instanceof Applications.EmailApplication))
						{
							page.applicationPage
							(	'search',
								{
									mode:			'text',
									search:			`[${oldName}]`,
									replaceWith:	`[${newName}]`,
									searchIn:		'all',
									matchCase:		true,
									wholeWord:		true
								}
							);
						}
					}
				}
			);
			//#endregion
		}).promise();
	}
}