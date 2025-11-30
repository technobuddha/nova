using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;

namespace Eliza.Nova.Designer.NovaUtility
{
    public class ComparePOC
    {
        public void Comapre(Application app1, Application app2)
        {
            KellermanSoftware.CompareNetObjects.ComparisonConfig config = new KellermanSoftware.CompareNetObjects.ComparisonConfig();
            config.MaxDifferences = 99999999;


            KellermanSoftware.CompareNetObjects.CompareLogic compare = new KellermanSoftware.CompareNetObjects.CompareLogic(config);

            KellermanSoftware.CompareNetObjects.ComparisonResult result = compare.Compare(app1, app2);
            
        }
    }
}
