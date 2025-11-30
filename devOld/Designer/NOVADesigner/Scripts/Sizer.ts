	class Sizer
	{
		//#region private methods
		private static _compute(target, width, height)
		{
			let wOuter		= width  || target.outerWidth(true);
			let hOuter		= height || target.outerHeight(true);
			let wBorder		= target.outerWidth(true)	- target.width();
			let hBorder		= target.outerHeight(true)	- target.height();
			let wInner		= wOuter					- wBorder;
			let hInner		= hOuter					- hBorder;
			let wExtent		= wOuter;
			let hExtent		= hOuter;
			let handle		= target.children('.ui-resizable-handle.ui-resizable-e');

			if(handle.length)
				wExtent		+= handle.width() - (target.width() - handle.position().left);
			handle			= target.children('.ui-resizable-handle.ui-resizable-w');
			if(handle.length)
				wExtent		+= handle.width() + handle.position().left;
			handle			= target.children('.ui-resizable-handle.ui-resizable-n');
			if(handle.length)
				hExtent		-= handle.position().top;
			return { wExtent: wExtent, hExtent: hExtent, wOuter: wOuter, wInner: wInner, hOuter: hOuter, hInner: hInner };
		}
		//#endregion private methods

		constructor(a, b?, c?, d?)
		{
			this.windowWidth	= a instanceof jQuery ? a.width()  : a || 0;
			this.windowHeight	= a instanceof jQuery ? a.height() : b || 0;
			this.windowLeft		= c || 0;
			this.windowTop		= d || 0;
		}

		public		windowWidth:						number;
		public		windowHeight:						number;
		public		windowLeft:							number;
		public		windowTop:							number;

		public left(target, width?)
		{
			if(target.is(':visible'))
			{
				let size		= Sizer._compute(target, width, this.windowHeight);

				target.css( { top: this.windowTop, left: this.windowLeft, width: size.wInner, height: size.hInner } );
				this.windowLeft		+= size.wExtent;
				this.windowWidth	-= size.wExtent;
			}
			return target;
		}
		public right(target, width?)
		{
			if(target.is(':visible'))
			{
				let size		= Sizer._compute(target, width, this.windowHeight);

				target.css( { top: this.windowTop, left: this.windowLeft + this.windowWidth - size.wOuter, width: size.wInner, height: size.hInner } );
				this.windowWidth	-= size.wExtent;
			}
			return target;
		}
		public top(target, height?)
		{
			if(target.is(':visible'))
			{
				let size		= Sizer._compute(target, this.windowWidth, height);

				target.css( { top: this.windowTop, left: this.windowLeft, width: size.wInner, height: size.hInner } );
				this.windowTop		+= size.hExtent;
				this.windowHeight	-= size.hExtent;
			}
			return target;
		}
		public bottom(target, height?)
		{
			if(target.is(':visible'))
			{
				let size		= Sizer._compute(target, this.windowWidth, height);

				target.css( { top: this.windowTop + this.windowHeight - size.hOuter, left: this.windowLeft, width: size.wInner, height: size.hInner } );
				this.windowHeight	-= size.hExtent;
			}
			return target;
		}
		public full(target, width?, height?)
		{
			let size		= Sizer._compute(target, width || this.windowWidth, height || this.windowHeight);

			target.css( { top: this.windowTop, left: this.windowLeft, width: size.wInner, height: size.hInner } );
			this.windowTop		+= size.hExtent;
			this.windowHeight	-= size.hExtent;
			return target;
		}
		public relativeTo(element)
		{
			this.windowLeft	= parseInt(element.css('left'));
			this.windowTop	= parseInt(element.css('top'));
		}
		public canFit(target, width?, height?)
		{
			if(target.is(':visible'))
			{
				if(this.windowWidth > 0 && this.windowHeight > 0)
				{
					let size		= Sizer._compute(target, width, height);

					return this.windowWidth >= size.wExtent && this.windowHeight >= size.hExtent;
				}
				else
					return false;
			}
			return true;
		}
		public hide(target)
		{
			if(target.is(':visible'))
				target.css( { top: -1000000, left: -1000000 } );
		}
	}
