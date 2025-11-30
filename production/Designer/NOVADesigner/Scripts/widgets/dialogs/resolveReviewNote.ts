namespace Dialogs
{
	export function resolveReviewNote(applicationID: number, componentID: string, sequence: number, summary: string, description: string, userName: string, timeStamp: string): JQueryPromise<string>
	{
		return $.Deferred<string>(function(defer)
		{
			Dialogs.form
			(
				{
					title:			'Resolve Review Note',
					form:
					{
						labelWidth:		100,
						columnWidth:	[ 440, 150],
						rows:
						[
							{	label:	'Summary',
								columns:
								[
									$('<div colspan="2">')
									.append($('<span>').text(summary))
								]
							},
							{	label:	'Description',
								columns:
								[
									$('<div colspan="2">')
									.append($('<span>').text(description))
								]
							},
							{	label:	'Created',
								columns:
								[
									$('<div>')
									.append($('<span>').text(userName)),
									$('<div>')
									.append($('<span>').text(timeStamp))
								]
							},
							{
								label:	'Resolution',
								columns:
								[
									UI.Field.textarea
									(	String.empty,
										{
											colspan:		2,
											name:			'resolution',
											title:			'Resolution',
											placeholder:	'Resolution',
											required:		false,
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
					let resolution = form.find('[name=resolution]').val().trim();
					defer.resolve(resolution === String.empty ? null : resolution);
				}
			)
			.fail(defer.reject)
			;
		}).promise();
	}
}