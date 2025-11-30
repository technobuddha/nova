namespace Widget.ReviewNotesDisplay
{
	interface Info
	{
		reviewNote:		ReviewNotes.ReviewNote;
		found:			boolean;
		moduleName?:	string;
		summary?:		string;
		description?:	string;
		creator?:		string;
		created?:		string;
	}


	export interface Options	extends Widget.Display.Options
	{
		updateInterval?:										number;
	}

	export interface Widget		extends Widget.Display.Widget
	{
		options:												Options;

		timer:													number;
		pageState:												PageStateProxy;
		reviewInfo:												StringDictionary<StringDictionary<NumberDictionary<Info>>>;
		openComponentID:										string;
		openSequence:											number;

		_fetch():												void;
		_showNote(componentID: string, index?: number):			void;
		_updateTitle(count: number):							void;
		_killTimer():											void;

		editReviewNotes(componentID: string):					void;
		openNote(componentID: string, sequence?: number):		void;
		closeNote():											void;
	}

	$.widget
	(	'eliza.reviewNotesDisplay',
		$.eliza.display,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Review Notes',
				icon:				'eliza-icon-review',
				supportsPageTheme:	true,

				updateInterval:		30000,

			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget.timer			= null;
				widget.reviewInfo		= {};
				widget.openComponentID	= null;
				widget.openSequence		= null;

				element
				.addClass('reviewNotesDisplay')
				.attr('auto-restore', 'true')
				.append( $('<div class="contents ui-widget-content">') )
				.hide()
				;
			},
			//#endregion
			_destroy:			function()
			{
				let widget		= <Widget>this;
				widget._killTimer();
				widget._super();
			},
			_killTimer:				function()
			{
				let widget		= <Widget>this;
				if(widget.timer !== null)
				{
					clearTimeout(widget.timer);
					widget.timer = null;
				}
			},

			//#region _fetch
			_fetch:					function()
			{
				let widget		= <Widget>this;
				widget._killTimer();

				let element		= widget.element;
				let options		= widget.options;
				let pageState	= widget.pageState;

				if(!pageState.isLoading)
				{
					let page		= pageState.page;
					let pageID		= pageState.id;
					let panel		= element.find(`.panel[for="${pageID}"]`);
					let target		= panel.find('.reviewNoteList');
					let pageInfo	= widget.reviewInfo[pageID];

					_.each(pageInfo, (infos) => _.each(infos, (info) => { info.found = false; }));

					ReviewNotes.Service.getApplicationNotes(pageState.application.ApplicationId)
					.done
					(	function(reviewNotes)
						{
							if (!widget.pageState)	// in case async callback occurs after this window closes or is deactivated
								return;
							_.each
							(	reviewNotes,
								function(reviewNote)
								{
									let componentID	= reviewNote.ComponentID;
									if($(`#${pageState.addPrefix(componentID)}`).length)
									{
										let sequence	= reviewNote.Sequence;

										let info		={ found: true, reviewNote: reviewNote, summary: reviewNote.Summary, description: reviewNote.Description };

										if(componentID in pageInfo)
										{
											let infos	= pageInfo[componentID];
											if(sequence in infos)
											{
												let info		= infos[sequence];
												info.found		= true;
												info.reviewNote	= reviewNote;
											}
											else
												infos[sequence] = info;
										}
										else
										{
											pageInfo[componentID]	= { [sequence]: info};
										}
									}
								}
							);

							_.each
							(	_.keys(pageInfo),
								function(componentID)
								{
									let infos	= pageInfo[componentID];

									_.each
									(	_.keys(infos),
										function(sequence)
										{
											if(!infos[sequence].found)
											{
												delete infos[sequence];
												$(`#reviewNote-${componentID}♦${sequence}`).remove();
											}
										}
									);

									let count	= _.size(infos);
									if(count === 0)
									{
										$(`#${widget.pageState.addPrefix(componentID)}`).children('.reviewMenu').removeAttr('reviewNotes');
										delete pageInfo[componentID];
									}
									else
									{
										$(`#${widget.pageState.addPrefix(componentID)}`).children('.reviewMenu').attr('reviewNotes', count);
									}
								}
							);

							let count = 0;
							_.each
							(	pageInfo,
								function(infos, componentID)
								{
									let component	= $(`#${widget.pageState.addPrefix(componentID)}`);
									let moduleName	= component.closest('.modulePane').modulePane('option', 'title');

									_.each
									(	infos,
										function(info, sequence)
										{
											let reviewNote	= info.reviewNote;
											let noteID		= componentID + '♦' + sequence;

											count++;

											if
											(	info.moduleName		!== moduleName
											||	info.summary		!== reviewNote.Summary
											||	info.creator		!== reviewNote.Creator
											||	info.created		!== reviewNote.Created
											)
											{
												info.moduleName		= moduleName;
												info.summary		= reviewNote.Summary;
												info.description	= reviewNote.Description;
												info.creator		= reviewNote.Creator;
												info.created		= reviewNote.Created;

												let display			=
												$('<div class="reviewNoteItem">')
												.prop('id',				'reviewNote-' + noteID)
												.append
												(	$('<span>').text(info.moduleName),
													$('<span>').text(info.summary),
													$('<span>').text(info.creator),
													$('<span>').text(info.created)
												)
												.on
												(	'click',
													function()
													{
														widget._showNote(componentID, +sequence);
													}
												);

												let current	= $(`#reviewNote-${noteID}`);
												if(current.length)
													current.replaceWith(display);
												else
													target.prepend(display);
											}
										}
									);
								}
							);

							widget._updateTitle(count);
							if(widget.openComponentID)
								widget.openNote(widget.openComponentID, widget.openSequence);

							widget.timer = setTimeout(() => widget._fetch(), options.updateInterval);
						}
					);
				}
			},
			//#endregion
			//#region _showNote
			_showNote:							function(componentID, sequence)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let	component	= $(`#${widget.pageState.addPrefix(componentID)}`);

				if(component.length)
				{
					let pane	= component.closest('.pane');

					if(pane.length)
						pane.pane('showElement', component).closest('.page').page('showPane', pane);

					component.scrollintoview();
					widget.openNote(componentID, sequence);

					//Wait for scrolinto view to do it's thing
					Delay
					(	function()
						{
							$(document.body).append
							(	$('<div class="reviewNotesCallout">')
								.css
								(
									{	top:	element.offset().top,
										left:	element.offset().left,
										width:	element.outerWidth(),
										height:	element.outerHeight()
									}
								)
								.animate
								(
									{
										top:	component.offset().top,
										left:	component.offset().left,
										width:	component.outerWidth(),
										height:	component.outerHeight()
									},
									{
										duration:	500,
										complete:	function()
										{
											$(this).animate
											(
												{
													opacity: 0
												},
												{
													duration:	400,
													complete:	function()
													{
														$(this).remove();
													}
												}
											);
										}
									}
								)
							);
						},
						250
					);
				}
			},
			//#endregion
			//#region _updateTitle
			_updateTitle:		function(count)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._setOption('title', count > 0 ? 'Review Notes (' + count + ')' : 'Review Notes');
				element.toggle(count > 0 && !element.hasClass('closed'));
				$('.displayManager').displayManager('arrange');
			},
			//#endregion
			//#region override(satellite) pageCreated
			pageCreated:			function(pageState)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				widget._super(pageState);

				let element			= widget.element;
				let contents		= element.find('.contents');
				let panel			= $('<div class="panel ui-widget-content">').attr('for', pageState.id)
				.append
				(	$('<div class="list">')
					.append
					(	$('<div class="header ui-state-default">')
						.append
						(	$('<span>').text('Module'),
							$('<span>').text('Summary'),
							$('<span>').text('User Name'),
							$('<span>').text('Time Stamp'),
							$('<span>').text(String.nbsp)
						)
					)
					.append( $('<div class="reviewNoteList">') )
				)
				.append($('<div class="detail">'))
				.hide();

				contents.append(panel);

				widget.reviewInfo[pageState.id]	= {};

				pageState
				//#region on Page:setApplication
				.on
				(	'PAGE:loaded',
					function()
					{
						if(widget.pageState === pageState)
							widget._fetch();
					}
				)
				//#endregion
				//#region on PAGE:activated
				.on
				(	'PAGE:activated',
					function()
					{
						widget.pageState	= pageState;

						contents.children().each
						(	function()
							{
								$(this).toggle( $(this).attr('for') === pageState.id);
							}
						);

						widget._fetch();
					}
				)
				//#endregion
				//#region on PAGE:deactivated
				.on
				(	'PAGE:deactivated',
					function()
					{
						widget._killTimer();
						widget.pageState	= null;

						contents.children().hide();

						widget._updateTitle(0);
					}
				)
				//#endregion
				//#region on PAGE:closed
				.on
				(	'PAGE:closed',
					function()
					{
						widget._killTimer();
						panel.remove();
						widget._updateTitle(0);

						delete widget.reviewInfo[pageState.id];


						pageState.destroy();
						widget.pageState	= null;
					}
				)
				//#endregion
				//#region on PAGE:readonly PaGE:editable Page:texting PAGE:activated
				.on
				(	'PAGE:readonly PAGE:editable PAGE:testing PAGE:activated',
					function()
					{
						element.find('[name=resolve]').toggle(pageState.isEditable);
					}
				)
				//#endregion
				;

				element.find('[name=resolve]').toggle(pageState.isEditable);
			},
			//#endregion
			//#region editReviewNotes
			editReviewNotes:						function(componentID)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let pageState	= widget.pageState;
				let pageID		= pageState.id;

				Dialogs.editReviewNotes
				(	pageState.application.ApplicationId,
					componentID,
					_.map(widget.reviewInfo[pageID][componentID], (info) => info.reviewNote),
					pageState.isEditable,
					pageState.isEditable || pageState.isTesting
				)
				.done
				(	function()
					{
						widget._fetch();
					}
				);
			},
			//#endregion
			//#region openNote
			openNote:							function(componentID, sequence?)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let component	= $(`#${widget.pageState.addPrefix(componentID)}`);
				let page		= component.closest('.page');	// FIXME won't work is the pane has been moved to another page...
				let panel		= element.find(`.panel[for="${page.prop('id')}"]`);
				let detail		= panel.find('.detail');
				let infos		= widget.reviewInfo[widget.pageState.id][componentID];

				$('.review-open').removeClass('review-open');
				if(infos && _.size(infos) > 0)
				{
					component.addClass('review-open');

					if(_.isNil(sequence) || !infos[sequence])
						sequence	= +(_.keys(infos)[0]);

					detail.empty().css('display', 'flex')
					.append
					(	$('<div class="header">')
						.append
						(	$('<button>')
							.button
							(	{
									icons:		{ primary: 'ui-icon-closethick' },
									text:		false,
								}
							)
							.on('click', () => widget.closeNote())
						),
						$('<div class="summary">')
						.append
						(	$('<select name="summary">')
							.append(_.map(infos, (info, seq) => $('<option>').attr('value', seq).attr('selected', +seq === sequence ? 'selected' : null).text(info.summary)))
							.on
							(	'change',
								function()
								{
									widget.openNote(componentID, +$(this).val());
								}
							),
							$('<div name="count">').text(infos ? _.size(infos) : 0)
						)
					)
					.append
					(	$('<div class="description">')
						.append($('<p name="description">').text(infos[sequence].reviewNote.Description))
					)
					.append
					(	$('<div class="created">')
						.append($('<div name="username">').text(infos[sequence].reviewNote.Creator), $('<div name="timestamp">').text(infos[sequence].reviewNote.Created))
					)
					.append
					(	$('<div class="command">')
						.append
						(	$('<button>')
							.button
							(	{
									icons:		{ primary: 'eliza-icon-review-view' },
									label:		'Show',
									text:		true,
								}
							)
							.on
							(	'click',
								function()
								{
									widget._showNote(componentID, sequence);
								}
							),
							$('<button>')
							.button
							(	{
									icons:		{ primary: 'eliza-icon-review-edit' },
									label:		'Edit',
									text:		true,
								}
							)
							.on
							(	'click',
								function()
								{
									widget.editReviewNotes(componentID);
								}
							),
							$('<button name="resolve">')
							.button
							(	{
									icons:		{ primary: 'eliza-icon-review-resolve' },
									label:		'Resolve',
									text:		true,
								}
							)
							.toggle(widget.pageState.isEditable)
							.on
							(	'click',
								function()
								{
									let	applicationID	= widget.pageState.application.ApplicationId;
									let summary			= infos[sequence].summary;
									let description		= infos[sequence].description;
									let creator			= infos[sequence].creator;
									let created			= infos[sequence].created;

									Dialogs.resolveReviewNote(applicationID, componentID, sequence, summary, description, creator, created)
									.done
									(	function(resolution)
										{
											ReviewNotes.Service.resolve
											(	widget.pageState.application.ApplicationId,
												componentID,
												sequence,
												resolution,
												Access.getDisplayName(),
												new Date().format(ReviewNotes.ReviewNote.dateFormat)
											);
											delete infos[sequence];

											if(_.size(infos) === 0)
												widget.closeNote();
											else
											{
												widget.openNote(componentID, +(_.keys(infos)[0]));
											}

											widget._fetch();
										}
									);
								}
							)
						)
					);

					widget.openComponentID	= componentID;
					widget.openSequence		= sequence;
				}
				else
					widget.closeNote();
			},
			//#endregion
			//#region closeNote
			closeNote:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('.panel .detail:visible').each( function() { $(this).empty().css('display', 'none'); } );
				$('.review-open').removeClass('review-open');

				widget.openComponentID	= null;
				widget.openSequence		= null;
				widget._fetch();
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	reviewNotesDisplay: JQueryUI.Widget;
}

interface JQuery
{
	reviewNotesDisplay(...args: any[]): any;
}