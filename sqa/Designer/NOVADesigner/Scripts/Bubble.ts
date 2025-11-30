namespace Bubble
{
	interface BubbleOptionBag
	{
		my:			string;
		at:			string;
		of:			JQuery;
		className?:	string;
		contents:	JQuery | string | JQuery[] | string[];
		noClose?:	boolean;
		duration?:	number;
		delay?:		number;
	}

	export function show(options: BubbleOptionBag)
	{
		let bubble;
		let	my		= options.my;
		let at		= options.at;
		let of		= options.of;

		$('.bubble').remove();

		$(document.body)
		.append
		(	bubble = $('<div class="bubble">')
			.addClass(options.my)
			.addClass(options.className)
			.append(options.contents)
			.hide()
		);

		if(!options.noClose)
		{
			bubble
			.prepend( $('<span class="close">').text('Ⓧ') )
			.on('click', function() { bubble.remove(); });
		}

		let	myLR		= my.split(' ')[0];
		let myTB		= my.split(' ')[1];

		let atLeft		= at.split(' ')[0] === 'left' ? of.offset().left : of.offset().left + of.outerWidth();
		let atTop		= at.split(' ')[1] === 'top'  ? of.offset().top  : of.offset().top  + of.outerHeight();

		if(myLR === 'left'   && (atLeft + bubble.outerWidth(true))  > $(window).width())
			myLR	= 'right';
		else
		if(myLR === 'right'  && (atLeft - bubble.outerWidth(true))  < 0)
			myLR	= 'left';

		if(myTB === 'top'    && (atTop  + bubble.outerHeight(true)) > $(window).height())
			myTB	= 'bottom';
		else
		if(myTB === 'bottom' && (atTop  - bubble.outerHeight(true)) < 0)
			myTB	= 'top';

		if(myTB === 'top')
			my	= myLR + ' ' + myTB + '+12';
		else
			my	= myLR + ' ' + myTB + '-12';

		bubble.removeClass('top bottom left right').addClass(myLR).addClass(myTB);

		Delay
		(	function()
			{
				bubble
				.position( { my: my, at: at, of: of } )
				.fadeIn
				(	1000,
					function()
					{
						Delay
						(	function()
							{
								bubble.fadeOut
								(	1000,
									function()
									{
										bubble.remove();
									}
								);
							},
							options.duration || 6000
						);
					}
				);
			},
			options.delay || 0
		);
	}
}
