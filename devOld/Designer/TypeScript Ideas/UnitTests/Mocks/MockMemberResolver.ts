/// <reference path="../../Scripts/ViewSOC/IMemberResolver.ts" />
/// <reference path="../../Scripts/ViewSOC/Member Metadata.ts" />

namespace Mocks
{
	export class MockMemberResolver extends viewSOC.MemberResolver
	{
		constructor(fallback?: viewSOC.IMemberResolver)
		{
			super(fallback === undefined ? viewSOC.MemberResolver.Default : fallback);
		}

	}
}