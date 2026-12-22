import { VehicleManager } from "../../../../../components/common/vehicle-manager";

export default async function ModelSubmodelsPage({ params }: PageProps<"/vehicles/submodel/[modelId]">) {
  const { modelId } = await params;
  return <VehicleManager kind="submodels" selectedModelId={modelId} />;
}
