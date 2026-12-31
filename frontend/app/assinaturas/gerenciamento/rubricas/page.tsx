import { fetchRubrica } from '@/services/server/rubricas'
import RubricasClient from './rubricas-client'

export default async function Page() {
    const json = await fetchRubrica()

    return (
        <RubricasClient initialData={json.data || []} />
    )
}