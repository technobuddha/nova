namespace Dialogs
{
	import ReviewNote = ReviewNotes.ReviewNote;

	export function editReviewNotes(applicationID: number, componentID: string, reviewNotes: ReviewNote[], allowResolve: boolean, allowAdd: boolean): JQueryPromise<void>
	{
		return $.Deferred<void>(function(defer)
		{
			interface Note
			{
				isNew:			boolean,
				isResolved:		boolean,
				reviewNote:		ReviewNote,
			}

			let notes = _.map(reviewNotes, (r) => ({ isNew: false, isResolved: false, reviewNote: r } as Note));

			Dialogs.form
			(
				{
					title:		'Review Notes',
					form:
					{
						labelWidth:			0,
						errorIndicator:		'none',
						columnWidth:		690,
						rows:
						[
							{
								columns:
								[
									UI.Field.collection
									(	notes,
										{
											errorIndicator:	'none',
											name:			'reviewNotes',
											columnWidth:	690,
											stripe:			true,
											allowAdd:		allowAdd,
											//#region populate
											populate:			function(index, note: Note)
											{
												let rows	= [] as UI.Form.UIRow[];

												rows.push
												(
													{
														columns:
														[
															UI.Field.hidden
															(
																[
																	{
																		name:	'isNew',
																		value:	_.isNil(note) || note.isNew		? 'true' : 'false',
																	},
																	{
																		name:	'isResolved',
																		value:	note && note.isResolved			? 'true' : 'false',
																	}
																]
															)
														]
													}
												);

												if(_.isNil(note) || note.isNew)
												{
													let creator	= _.isNil(note) ? Access.getDisplayName()					: note.reviewNote.Creator;
													let created = _.isNil(note) ? new Date().format(ReviewNote.dateFormat)	: note.reviewNote.Created;

													rows.push
													(
														{
															columns:
															[
																UI.Field.hidden
																(
																	[
																		{
																			name:		'creator',
																			value:		creator,
																		},
																		{
																			name:		'created',
																			value:		created,
																		}
																	]
																)
															]
														},
														{	label:	'Summary',
															columns:
															[
																UI.Field.text
																(	_.isNil(note) ? String.empty : note.reviewNote.Summary,
																	{
																		colspan:		2,
																		name:			'summary',
																		title:			'Summary',
																		placeholder:	'Summary',
																		required:		true,
																		readonly:		!(_.isNil(note)  || note.isNew)
																	}
																)
															]
														},
														{	label:	'Description',
															columns:
															[
																UI.Field.textarea
																(	_.isNil(note) ? String.empty : note.reviewNote.Description,
																	{
																		colspan:		2,
																		name:			'description',
																		title:			'Description',
																		placeholder:	'Description',
																		required:		true,
																	}
																)
															]
														},
														{	label:	'Created',
															columns:
															[
																$('<div>').append($('<span>').text(creator)),
																$('<div>').append($('<span>').text(created)),
															]
														}
													);
												}
												else
												{
													rows.push
													(
														{
															columns:
															[
																UI.Field.hidden
																(
																	[
																		{
																			name:		'summary',
																			value:		note.reviewNote.Summary,
																		},
																		{
																			name:		'description',
																			value:		note.reviewNote.Description,
																		},
																		{
																			name:		'sequence',
																			value:		note.reviewNote.Sequence,
																		},
																		{
																			name:		'creator',
																			value:		note.reviewNote.Creator,
																		},
																		{
																			name:		'created',
																			value:		note.reviewNote.Created,
																		},
																		{
																			name:		'resolver',
																			value:		note.reviewNote.Resolver,
																		},
																		{
																			name:		'resolved',
																			value:		note.reviewNote.Resolved,
																		},
																	]
																)
															]
														},
														{	label:	'Summary',
															columns:
															[
																$('<div colspan="2">')
																.append($('<span>').text(note.reviewNote.Summary))
															]
														},
														{	label:	'Description',
															columns:
															[
																$('<div colspan="2">')
																.append($('<span>').text(note.reviewNote.Description))
															]
														},
														{	label:	'Created',
															columns:
															[
																$('<div>').append($('<span>').text(note.reviewNote.Creator)),
																$('<div>').append($('<span>').text(note.reviewNote.Created)),
															]
														},
														{
															label:		'Resolution',
															className:	note.isResolved ? null : 'hidden',
															columns:
															[
																UI.Field.textarea
																(	note.reviewNote.Resolution,
																	{
																		colspan:		2,
																		name:			'resolution',
																		title:			'Resolution',
																		placeholder:	'Resolution',
																		required:		false,
																	}
																)
															]
														},
														{	label:		'Resolved',
															className:	note.isResolved ? null : 'hidden',
															columns:
															[
																$('<div>').append($('<span class="resolver">').text(note.reviewNote.Resolver)),
																$('<div>').append($('<span class="resolved">').text(note.reviewNote.Resolved)),
															]
														}
													);
												}

										return	{
													columns:
													[
														UI.Form.create
														(
															{
																labelWidth:		100,
																columnWidth:	[ 440, 150],
																rows:			rows,
															}
														)
													],
													title:		_.isNil(note) || note.isNew ? 'Delete this review note'	: 'Resolve this review note',
													icon:		_.isNil(note) || note.isNew ? 'ui-icon-trash'			: ('eliza-icon-review-resolve' + (note.isResolved ? ' ui-state-active' : '')),
													allowDel:	_.isNil(note) || note.isNew ? true						: allowResolve,
												}
											},
											//#endregion
											//#region fetch
											fetch:			function(rows)
											{
												let notes	= [] as Note[];

												_.each
												(	rows,
													function(row)
													{
														notes.push
														(
															{	isNew:		$(row).find('[name=isNew]').val()		=== 'true',
																isResolved:	$(row).find('[name=isResolved]').val()	=== 'true',
																reviewNote:	new ReviewNotes.ReviewNote
																(
																	{
																		Sequence:		$(row).find('[name=sequence]').val(),
																		Summary:		$(row).find('[name=summary]').val(),
																		Description:	$(row).find('[name=description]').val(),
																		Creator:		$(row).find('[name=creator]').val(),
																		Created:		$(row).find('[name=created]').val(),
																		Resolution:		$(row).find('[name=resolution]').val(),
																		Resolved:		$(row).find('[name=resolved]').val(),
																		Resolver:		$(row).find('[name=resolver]').val()
																	}
																)
															}
														);
													}
												);

												return notes;
											},
											//#endregion
											//#region beforeDel
											beforeDel:		function(row, callback)
											{
												if(row.find('[name=isNew]').val() === 'true')
													callback();
												else
												{
													row.closest('.collection').UIcontrol_collection
													(	'do',
														function()
														{
															if(row.find('[name=isResolved]').val() === 'true')
															{
																row.find('.ui-icon').removeClass('ui-state-active');
																row.find('[name=resolution]').closest('.row').addClass('hidden');
																row.find('.resolver').closest('.row').addClass('hidden');
																row.find('[name=isResolved]').val('false');
															}
															else
															{
																let resolver	= Access.getDisplayName();
																let resolved	= new Date().format(ReviewNote.dateFormat)

																row.find('.ui-icon').addClass('ui-state-active');
																row.find('[name=resolution]').closest('.row').removeClass('hidden');
																row.find('.resolver').closest('.row').removeClass('hidden');
																row.find('[name=resolver]').val(resolver);
																row.find('[name=resolved]').val(resolved);
																row.find('.resolver').text(resolver);
																row.find('.resolved').text(resolved);
																row.find('[name=isResolved]').val('true');

																row.find('[name=resolution]').focus();
															}
														}
													);
												}
											},
											//#endregion
										}
									)
								]
							}
						]
					}
				}
			)
			.done
			(	function(form)
				{
					let jobs = [] as JQueryPromise<void>[];

					_.each
					(	form.find('[name=reviewNotes]').UIcontrol_collection('getValue') as Note[],
						function(note)
						{
							if(note.isNew)
								jobs.push(ReviewNotes.Service.create(applicationID, componentID, note.reviewNote.Summary, note.reviewNote.Description, note.reviewNote.Creator, note.reviewNote.Created));
							else
							if(note.isResolved)
								jobs.push(ReviewNotes.Service.resolve(applicationID, componentID, note.reviewNote.Sequence, note.reviewNote.Resolution, note.reviewNote.Creator, note.reviewNote.Created));
						}
					)

					$.whenAll(jobs)
					.done(defer.resolve)
					.fail(defer.reject)
					;
				}
			)
			.fail(defer.reject)
			;
		}).promise();
	}
}