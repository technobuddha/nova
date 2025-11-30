namespace MathEx
{
	export function lerp(start: number, end: number, percentage: number): number
	{
		if (start < end)
			return start + (end - start) * percentage;
		else
			return end + (start - end) * (1.0 - percentage);
	};

	export function isPowerOfTwo(x: number): boolean
	{
		if(x < 2)
			return false;

		if(x & (x - 1))
			return false;

		return true;
	}
}

