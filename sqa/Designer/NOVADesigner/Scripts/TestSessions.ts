namespace TestSessions
{
	export interface TestSession
	{
		versions:	number[];
		passed:		StringDictionary<boolean>;
	}

	interface TestSessionOpenResult
	{
		name:			string;
		session:		TestSession;
	}

	export function open(applicationID: number, name: string, version: number): JQueryPromise<TestSessionOpenResult>
	{
		return $.Deferred<TestSessionOpenResult>(function(defer)
		{
			let onRadioClick	= function()
			{
				let pane	= $(this).closest('.pane');
				let name	= pane.find('[name=testSession]:checked').val();

				pane.find('[name=newSession]').paragraph
				(	'option',
					{
						required:	Object.isNullUndefinedOrWhitespace(name),
						readonly:	!Object.isNullUndefinedOrWhitespace(name),
					}
				).paragraph('validate');
			}

			Service.list(applicationID)
			.done
			(	function(testSessions)
				{
					let dn			= Access.getDisplayName() + ' - ' + new Date().format('MMM DD YYYY HH:mm AM');
					let c			= 1;
					let defaultName	= dn;
					while(_.map(testSessions, 'name').includes(defaultName))
						defaultName = dn + ' (' + ++c + ')';

					let list	= $('<ul class="list">')
					.append
					(	$('<li class="banner">').text(`Application "${name}" is currently version ${version}.`),
						$('<li class="header">').text('Create a new Test Session'),
						$('<li class="new">')
						.append
						(	$('<div class="choose">')
							.append( $('<input type="radio" name="testSession">').on('click', onRadioClick).prop('checked', true).val('') ),
							$('<div class="input">')
							.append
							(	$('<div name="newSession">').paragraph
								(
									{
										required:			true,
										trim:				true,
										compressWhitespace:	true,
										validator:			(widget: Widget.Paragraph.Widget, errorMessage: string) =>
										{
											if(!errorMessage && widget.options.required)
											{
												if(_.map(testSessions, (ts) => ts.Name.toLowerCase()).includes($(widget.element).val().toLowerCase()))
													errorMessage = "Test session name is in use";
											}

											return errorMessage;
										}
									}
								).val(defaultName)
							)
						)
					);


					if(!_.isNil(list) && list.length > 0)
					{
						list.append
						(	$('<li class="header">').text("Existing Test Sessions"),
							$('<li class="colheader">')
							.append
							(	$('<div class="choose">').text(String.nbsp),
								$('<div class="name">').text('Name'),
								$('<div class="creator">').text('Creator'),
								$('<div class="versions">').text('Versions'),
								$('<div class="created">').text('Created'),
								$('<div class="updated">"').text('Updated')
							)
						);

						_.each
						(	testSessions,
							function(ts)
							{
								list.append
								(	$('<li class="item">')
									.append
									(	$('<div class="choose">')
										.append( $('<input type="radio" name="testSession">').on('click', onRadioClick).val(ts.Name) ),
										$('<div class="name">').text(ts.Name),
										$('<div class="creator">').text(_.defaultTo(ts.Creator, 'Anonymous')),
										$('<div class="versions">').text(_.isNil(ts.Versions) ? String.empty : ts.Versions.join(', ')),
										$('<div class="created">').text(ts.Created),
										$('<div class="updated">"').text(ts.Updated)
									)
								);
							}
						);
					}

					list.find('[name=newSession]').trigger('edit');	// ensure the initial name is not a duplicate

					Dialogs.form
					(
						{
							title:		`Test Sessions for "${name}".`,
							custom:		list,
							className:	'testSession-dialog',
							width:		768,
						}
					)
					.done
					(	function(form)
						{
							if(form.find('[type=radio]:checked').val() === '')
							{
								let name	= form.find('[name=newSession]').val();

								Service.create(applicationID, name, Access.getDisplayName())
								.done(() => defer.resolve( { name: name, session: { versions: [], passed: {} } }))
								.fail(defer.reject)
								;
							}
							else
							{
								let name	= form.find('[name=testSession]:checked').val();

								Service.get(applicationID, name)
								.done
								(	function(session)
									{
										defer.resolve( { name: name, session: session } );
									}
								)
								.fail(defer.reject)
								;
							}
						}
					)
					.fail(defer.reject)
					;
				}
			);
		}).promise();
	}

	export namespace Service
	{
		interface TestSessionInfo
		{
			Name:		string;
			Versions:	number[];
			Created:	string;
			Updated:	string;
			Creator:	string;
		}

		export function list(applicationID: number): JQueryPromise<TestSessionInfo[]>
		{
			return Ajax<TestSessionInfo[]>('TestSessions', 'List', { applicationID: applicationID });
		}

		export function create(applicationID: number, name: string, creator: string): JQueryPromise<void>
		{
			return Ajax<void>('TestSessions', 'Create', { applicationID: applicationID, name: name, creator: creator });
		}

		export function get(applicationID: number, name: string): JQueryPromise<TestSession>
		{
			return Ajax<TestSession>('TestSessions', 'Get', { applicationID: applicationID, name: name });
		}

		export function set(applicationID: number, name: string, testSession: TestSession): JQueryPromise<void>
		{
			return Ajax<void>('TestSessions', 'Set', { applicationID: applicationID, name: name, json: JSON.stringify(testSession) });
		}
	}
}
