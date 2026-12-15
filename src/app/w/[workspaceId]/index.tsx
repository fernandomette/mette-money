import { Redirect, useLocalSearchParams } from 'expo-router';

/** `/w/:id` sozinho abre a aba Início. */
export default function WorkspaceIndex() {
  const { workspaceId } = useLocalSearchParams<{ workspaceId: string }>();
  return <Redirect href={`/w/${workspaceId}/home`} />;
}
