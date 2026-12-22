import { VehicleManager } from "../../../../../components/common/vehicle-manager";

export default async function MakeModelsPage({ params }: PageProps<"/vehicles/model/[makeId]">) {
  const { makeId } = await params;
  return <VehicleManager kind="models" selectedMakeId={makeId} />;
}
